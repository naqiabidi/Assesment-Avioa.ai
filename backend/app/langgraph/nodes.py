import json
from langchain_groq import ChatGroq
from app.config.settings import settings
from app.langgraph.state import AgentState
from app.langgraph.prompts import SYSTEM_PROMPT, INTENT_CLASSIFIER_PROMPT
from app.langgraph.tools import (
    LogInteractionTool,
    EditInteractionTool,
    HCPProfileLookupTool,
    FollowUpRecommendationTool,
    MeetingSentimentTool
)

# Helper to get LLM client
def _get_llm():
    return ChatGroq(
        api_key=settings.GROQ_API_KEY or "dummy_key",
        model_name=settings.GROQ_MODEL,
        temperature=0.0,
        model_kwargs={"response_format": {"type": "json_object"}}
    )

def node_classifier(state: AgentState) -> dict:
    """
    Analyzes the query and classifies user intent and tool choices.
    """
    llm = _get_llm()
    messages = [
        {"role": "system", "content": INTENT_CLASSIFIER_PROMPT},
        {"role": "user", "content": state.get("user_message", "")}
    ]
    try:
        response = llm.invoke(messages)
        res_json = json.loads(response.content)
        return {
            "intent": res_json.get("intent"),
            "tool_name": res_json.get("tool_name"),
            "errors": []
        }
    except Exception as e:
        return {
            "intent": "conversational",
            "tool_name": None,
            "errors": [f"Intent classification failed: {e}"]
        }

def node_log_interaction(state: AgentState) -> dict:
    """
    Executes LogInteractionTool to parse visit reports and insert logs.
    """
    try:
        # Run tool function directly with prompt description
        res_str = LogInteractionTool.invoke({"description": state.get("user_message", "")})
        res_data = json.loads(res_str)
        
        return {
            "success": res_data.get("success"),
            "response": res_data.get("message"),
            "structured_data": res_data.get("structured_data"),
            "interaction_id": res_data.get("structured_data", {}).get("id")
        }
    except Exception as e:
        return {
            "response": f"Failed to log interaction: {e}",
            "errors": [str(e)]
        }

def node_edit_interaction(state: AgentState) -> dict:
    """
    Extracts updates from message and executes EditInteractionTool.
    """
    llm = _get_llm()
    # Ask LLM to extract target interaction_id and updates parameters
    prompt = f"""Extract target interaction update parameters.
    Extract the 'interaction_id' (int) to modify, and a JSON object 'updates' of fields to change.
    
    Fields available: interaction_date, interaction_type, products_discussed, samples_given, sentiment, meeting_summary, notes, follow_up_date.
    
    User Query:
    {state.get("user_message", "")}
    
    Output JSON format:
    {{"interaction_id": 12, "updates": {{"follow_up_date": "2026-07-15"}}}}
    """
    try:
        resp = llm.invoke(prompt)
        parsed = json.loads(resp.content)
        
        inter_id = parsed.get("interaction_id")
        updates = parsed.get("updates", {})
        
        if not inter_id:
            return {
                "response": "Could not identify the interaction ID to edit. Please specify the log ID (e.g. 'Change follow-up date for interaction 5').",
                "errors": ["Missing interaction_id for edit."]
            }
            
        res_str = EditInteractionTool.invoke({
            "interaction_id": inter_id,
            "updates_json": json.dumps(updates)
        })
        res_data = json.loads(res_str)
        
        return {
            "response": res_data.get("message"),
            "structured_data": res_data.get("structured_data"),
            "interaction_id": inter_id
        }
    except Exception as e:
        return {
            "response": f"Failed to modify interaction log: {e}",
            "errors": [str(e)]
        }

def node_hcp_lookup(state: AgentState) -> dict:
    """
    Extracts target HCP name and executes HCPProfileLookupTool.
    """
    llm = _get_llm()
    prompt = f"""Extract the doctor's full name to search from this message.
    Return a JSON object containing "hcp_name" (string).
    
    User Query:
    {state.get("user_message", "")}
    """
    try:
        resp = llm.invoke(prompt)
        parsed = json.loads(resp.content)
        hcp_name = parsed.get("hcp_name")
        
        if not hcp_name:
            return {
                "response": "Could not identify the physician's name to search for. Please specify a name (e.g. 'Search for Dr. Sarah Jenkins').",
                "errors": ["Missing hcp_name for lookup."]
            }
            
        res_str = HCPProfileLookupTool.invoke({"hcp_name": hcp_name})
        res_data = json.loads(res_str)
        
        return {
            "response": res_data.get("message"),
            "structured_data": res_data.get("structured_data")
        }
    except Exception as e:
        return {
            "response": f"Failed to lookup HCP details: {e}",
            "errors": [str(e)]
        }

def node_followup_recommendation(state: AgentState) -> dict:
    """
    Executes FollowUpRecommendationTool on meeting summaries.
    """
    try:
        res_str = FollowUpRecommendationTool.invoke({"meeting_summary": state.get("user_message", "")})
        res_data = json.loads(res_str)
        return {
            "response": res_data.get("message"),
            "structured_data": res_data.get("structured_data")
        }
    except Exception as e:
        return {
            "response": f"Failed to compile follow-up recommendations: {e}",
            "errors": [str(e)]
        }

def node_meeting_sentiment(state: AgentState) -> dict:
    """
    Executes MeetingSentimentTool on text logs.
    """
    try:
        res_str = MeetingSentimentTool.invoke({"conversation_text": state.get("user_message", "")})
        res_data = json.loads(res_str)
        return {
            "response": res_data.get("message"),
            "structured_data": res_data.get("structured_data")
        }
    except Exception as e:
        return {
            "response": f"Failed to analyze conversation sentiment: {e}",
            "errors": [str(e)]
        }

def node_responder(state: AgentState) -> dict:
    """
    Node finalized response content when intent is conversational.
    """
    # If a tool has already successfully populated the response, skip LLM call
    if state.get("response") and not state.get("errors"):
        return {}

    llm = ChatGroq(
        api_key=settings.GROQ_API_KEY or "dummy_key",
        model_name=settings.GROQ_MODEL,
        temperature=0.7,
    )
    
    # Formulate conversational message lists
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    
    # Add chat history context if available
    for msg in state.get("chat_history", []):
        messages.append({"role": msg.role, "content": msg.content})
        
    messages.append({"role": "user", "content": state.get("user_message")})
    
    try:
        resp = llm.invoke(messages)
        return {
            "response": resp.content,
            "structured_data": {}
        }
    except Exception as e:
        return {
            "response": f"I received your input, but encountered an error processing requests: {e}",
            "errors": [str(e)]
        }
