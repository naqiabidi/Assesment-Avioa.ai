from typing import TypedDict, Annotated, Sequence, Optional, Dict, Any, List
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages

class AgentState(TypedDict):
    """
    State representing the exact context passed across the LangGraph AI Assistant nodes.
    Tightly aligns with user requirements for intent analysis, tool selection,
    and output serialization.
    """
    chat_history: Annotated[Sequence[BaseMessage], add_messages]
    user_message: str
    intent: Optional[str]
    tool_name: Optional[str]
    structured_data: Optional[Dict[str, Any]]
    response: Optional[str]
    interaction_id: Optional[int]
    errors: Optional[List[str]]
