from app.langgraph.state import AgentState

def route_to_tools(state: AgentState) -> str:
    """
    Edge router determining transition destination.
    Uses the tool_name key determined by the LLM to direct execution.
    """
    tool_name = state.get("tool_name")
    
    if not tool_name:
        return "responder"

    # Map selected tool string to node identifiers
    tool_map = {
        "LogInteractionTool": "node_log_interaction",
        "EditInteractionTool": "node_edit_interaction",
        "HCPProfileLookupTool": "node_hcp_lookup",
        "FollowUpRecommendationTool": "node_followup_recommendation",
        "MeetingSentimentTool": "node_meeting_sentiment"
    }

    return tool_map.get(tool_name, "responder")
