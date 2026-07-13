import uuid
from typing import Dict, Any, Optional
from app.langgraph.graph import compiled_graph

async def run_agent_workflow(message: str, thread_id: Optional[str] = None) -> Dict[str, Any]:
    """
    Invokes the compiled LangGraph workflow using thread checkpoint saver.
    
    :param message: Verbal query sent by representative.
    :param thread_id: Persistence session identifier key.
    """
    if not thread_id:
        thread_id = str(uuid.uuid4())

    # Configure session execution parameters
    config = {"configurable": {"thread_id": thread_id}}

    # Initialize states
    initial_state = {
        "user_message": message,
        "chat_history": [],
        "intent": None,
        "tool_name": None,
        "structured_data": {},
        "response": None,
        "interaction_id": None,
        "errors": []
    }

    # Execute workflow asynchronously
    final_state = await compiled_graph.ainvoke(initial_state, config=config)

    # Extract final responders payload
    return {
        "assistant_response": final_state.get("response"),
        "tool": final_state.get("tool_name"),
        "structured_data": final_state.get("structured_data", {}),
        "errors": final_state.get("errors", [])
    }
