import json
import datetime
from typing import Dict, Any, List, Optional
from langchain_core.tools import tool
from langchain_groq import ChatGroq
from app.config.settings import settings
from app.database.session import SessionLocal
from app.models.hcp import HCP
from app.models.interaction import Interaction
from app.services.interaction_service import InteractionService
from app.services.hcp_service import HCPService

# Initialize LLM with Temperature 0 for structural extraction
def _get_llm():
    return ChatGroq(
        api_key=settings.GROQ_API_KEY or "dummy_key",
        model_name=settings.GROQ_MODEL,
        temperature=0.0,
        model_kwargs={"response_format": {"type": "json_object"}}
    )

def _format_tool_response(success: bool, tool_used: str, message: str, structured_data: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "success": success,
        "tool_used": tool_used,
        "message": message,
        "structured_data": structured_data,
        "timestamp": datetime.datetime.now().isoformat()
    }

@tool
def LogInteractionTool(description: str) -> str:
    """
    Log an HCP interaction. Parses meeting descriptions to extract:
    Doctor Name, Hospital, Specialty, Interaction Type, Products Discussed, Samples Given, Meeting Summary, Sentiment, and Follow-up Date.
    """
    llm = _get_llm()
    prompt = f"""Analyze this meeting log and extract fields.
    Return a JSON object containing:
    - "hcp_name": String (e.g. "Dr. Sarah Jenkins")
    - "hospital": String (e.g. "Mercy Hospital")
    - "specialty": String (e.g. "Cardiology")
    - "interaction_type": String (Choice from: "Visit", "Call", "Email", "Conference")
    - "products_discussed": Array of strings (e.g. ["CardiaShield", "Lipitor"])
    - "samples_given": String or null (e.g. "5x CardiaShield Starter Pack")
    - "meeting_summary": String (detailed clinical highlights)
    - "sentiment": String (Choice from: "Positive", "Neutral", "Negative")
    - "follow_up_date": String or null (ISO Date string YYYY-MM-DD)

    Text log to analyze:
    {description}
    """
    try:
        response = llm.invoke(prompt)
        extracted = json.loads(response.content)
    except Exception as e:
        return json.dumps(_format_tool_response(False, "LogInteractionTool", f"Extraction failed: {e}", {}))

    # Match HCP in PostgreSQL database
    hcp_name = extracted.get("hcp_name")
    db = SessionLocal()
    try:
        # Check case-insensitive fuzzy match or direct name match
        db_hcp = db.query(HCP).filter(HCP.full_name.ilike(f"%{hcp_name}%")).first()
        
        if not db_hcp:
            # HCP does not exist; prompt representative to create hcp profiles first
            return json.dumps(_format_tool_response(
                False,
                "LogInteractionTool",
                f"Physician '{hcp_name}' not found in CRM database. Please register the HCP profile before logging visits.",
                extracted
            ))

        # Auto-create interaction record linked to resolved hcp_id
        # Convert date strings
        try:
            interaction_date = datetime.date.today()
            follow_up_date = None
            f_date_str = extracted.get("follow_up_date")
            if f_date_str:
                follow_up_date = datetime.datetime.strptime(f_date_str, "%Y-%m-%d").date()
        except Exception:
            follow_up_date = None

        db_interaction = Interaction(
            hcp_id=db_hcp.id,
            interaction_date=interaction_date,
            interaction_type=extracted.get("interaction_type", "Visit") or "Visit",
            products_discussed=extracted.get("products_discussed", []) or [],
            samples_given=extracted.get("samples_given"),
            sentiment=extracted.get("sentiment", "Neutral") or "Neutral",
            meeting_summary=extracted.get("meeting_summary"),
            notes=f"Auto-logged via AI Copilot.",
            follow_up_date=follow_up_date
        )
        db.add(db_interaction)
        db.commit()
        db.refresh(db_interaction)
        
        extracted["id"] = db_interaction.id
        extracted["hcp_id"] = db_hcp.id
        
        return json.dumps(_format_tool_response(
            True,
            "LogInteractionTool",
            f"Interaction logged successfully for {db_hcp.full_name}.",
            extracted
        ))
    except Exception as e:
        db.rollback()
        return json.dumps(_format_tool_response(False, "LogInteractionTool", f"Database transaction failed: {e}", extracted))
    finally:
        db.close()

@tool
def EditInteractionTool(interaction_id: int, updates_json: str) -> str:
    """
    Modify details of an existing logged interaction.
    Accepts interaction_id and updates_json string representing key-value updates to perform.
    """
    db = SessionLocal()
    try:
        db_interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not db_interaction:
            return json.dumps(_format_tool_response(
                False,
                "EditInteractionTool",
                f"Interaction record with ID {interaction_id} not found.",
                {}
            ))
            
        updates = json.loads(updates_json)
        
        # Merge update details dynamically
        for key, value in updates.items():
            if hasattr(db_interaction, key):
                # Format dates if needed
                if key in ["interaction_date", "follow_up_date"] and isinstance(value, str):
                    try:
                        value = datetime.datetime.strptime(value, "%Y-%m-%d").date()
                    except Exception:
                        pass
                setattr(db_interaction, key, value)
                
        db.commit()
        db.refresh(db_interaction)
        
        # Serialize fields for response
        res_data = {
            "id": db_interaction.id,
            "hcp_id": db_interaction.hcp_id,
            "interaction_type": db_interaction.interaction_type,
            "interaction_date": str(db_interaction.interaction_date),
            "follow_up_date": str(db_interaction.follow_up_date) if db_interaction.follow_up_date else None,
            "sentiment": db_interaction.sentiment,
            "samples_given": db_interaction.samples_given,
            "products_discussed": db_interaction.products_discussed,
            "meeting_summary": db_interaction.meeting_summary,
            "notes": db_interaction.notes
        }
        
        return json.dumps(_format_tool_response(
            True,
            "EditInteractionTool",
            f"Interaction log ID {interaction_id} updated successfully.",
            res_data
        ))
    except Exception as e:
        db.rollback()
        return json.dumps(_format_tool_response(False, "EditInteractionTool", f"Edit operation failed: {e}", {}))
    finally:
        db.close()

@tool
def HCPProfileLookupTool(hcp_name: str) -> str:
    """
    Retrieve Healthcare Professional information and visit history logs from database.
    """
    db = SessionLocal()
    try:
        # Search for HCP
        db_hcp = db.query(HCP).filter(HCP.full_name.ilike(f"%{hcp_name}%")).first()
        if not db_hcp:
            return json.dumps(_format_tool_response(
                False,
                "HCPProfileLookupTool",
                f"HCP '{hcp_name}' not found.",
                {}
            ))
            
        # Get visit history
        interactions = db.query(Interaction).filter(Interaction.hcp_id == db_hcp.id).order_by(Interaction.interaction_date.desc()).all()
        last_visit = str(interactions[0].interaction_date) if interactions else None
        
        history_list = []
        for inter in interactions:
            history_list.append({
                "id": inter.id,
                "date": str(inter.interaction_date),
                "type": inter.interaction_type,
                "summary": inter.meeting_summary,
                "products": inter.products_discussed
            })
            
        data = {
            "id": db_hcp.id,
            "full_name": db_hcp.full_name,
            "hospital": db_hcp.hospital,
            "specialty": db_hcp.specialty,
            "city": db_hcp.city,
            "email": db_hcp.email,
            "phone": db_hcp.phone,
            "last_visit_date": last_visit,
            "interaction_history": history_list
        }
        
        return json.dumps(_format_tool_response(
            True,
            "HCPProfileLookupTool",
            f"Found physician profile for {db_hcp.full_name}.",
            data
        ))
    finally:
        db.close()

@tool
def FollowUpRecommendationTool(meeting_summary: str) -> str:
    """
    Generate follow-up recommendations based on meeting notes or logs.
    """
    llm = _get_llm()
    prompt = f"""Given this meeting summary between a pharmaceutical rep and a physician, generate 2-3 logical, compliant next actions:
    Return a JSON object containing:
    - "recommendations": Array of strings (each a specific action suggestion, e.g. "Share clinical guidelines trial safety study", "Deliver samples within 1 week")
    
    Meeting Summary:
    {meeting_summary}
    """
    try:
        response = llm.invoke(prompt)
        data = json.loads(response.content)
        return json.dumps(_format_tool_response(
            True,
            "FollowUpRecommendationTool",
            "Follow-up suggestions compiled.",
            data
        ))
    except Exception as e:
        return json.dumps(_format_tool_response(False, "FollowUpRecommendationTool", f"Failed: {e}", {}))

@tool
def MeetingSentimentTool(conversation_text: str) -> str:
    """
    Analyze physician's verbal sentiment. Returns: Positive, Neutral, Negative, and confidence.
    """
    llm = _get_llm()
    prompt = f"""Perform sentiment analysis on this conversation.
    Return a JSON object containing:
    - "sentiment": String choice from: "Positive", "Neutral", "Negative"
    - "confidence": Float score between 0.0 and 1.0
    - "key_phrases": Array of strings indicating what drove the sentiment
    
    Conversation log:
    {conversation_text}
    """
    try:
        response = llm.invoke(prompt)
        data = json.loads(response.content)
        return json.dumps(_format_tool_response(
            True,
            "MeetingSentimentTool",
            f"Sentiment classified as {data.get('sentiment')}.",
            data
        ))
    except Exception as e:
        return json.dumps(_format_tool_response(False, "MeetingSentimentTool", f"Failed: {e}", {}))
