from langgraph.graph import StateGraph, END
from app.langgraph.state import AgentState
from app.langgraph.router import route_to_tools
from app.langgraph.memory import memory_checkpointer
from app.langgraph.nodes import (
    node_classifier,
    node_log_interaction,
    node_edit_interaction,
    node_hcp_lookup,
    node_followup_recommendation,
    node_meeting_sentiment,
    node_responder
)

# Initialize workflow StateGraph
workflow = StateGraph(AgentState)

# Register workflow nodes
workflow.add_node("classifier", node_classifier)
workflow.add_node("node_log_interaction", node_log_interaction)
workflow.add_node("node_edit_interaction", node_edit_interaction)
workflow.add_node("node_hcp_lookup", node_hcp_lookup)
workflow.add_node("node_followup_recommendation", node_followup_recommendation)
workflow.add_node("node_meeting_sentiment", node_meeting_sentiment)
workflow.add_node("responder", node_responder)

# Set starting point
workflow.set_entry_point("classifier")

# Add conditional edges from classifier router
workflow.add_conditional_edges(
    "classifier",
    route_to_tools,
    {
        "node_log_interaction": "node_log_interaction",
        "node_edit_interaction": "node_edit_interaction",
        "node_hcp_lookup": "node_hcp_lookup",
        "node_followup_recommendation": "node_followup_recommendation",
        "node_meeting_sentiment": "node_meeting_sentiment",
        "responder": "responder"
    }
)

# Connect tool execution results to responder formatter
workflow.add_edge("node_log_interaction", "responder")
workflow.add_edge("node_edit_interaction", "responder")
workflow.add_edge("node_hcp_lookup", "responder")
workflow.add_edge("node_followup_recommendation", "responder")
workflow.add_edge("node_meeting_sentiment", "responder")

# Terminate workflow after responder
workflow.add_edge("responder", END)

# Compile graph using memory checkpointer persistence
compiled_graph = workflow.compile(checkpointer=memory_checkpointer)
