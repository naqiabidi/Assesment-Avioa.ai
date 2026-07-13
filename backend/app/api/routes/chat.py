from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field
from app.langgraph.agent import run_agent_workflow

router = APIRouter()

class ChatRequest(BaseModel):
    message: str = Field(..., description="Natural language description from the representative.")

class ChatResponse(BaseModel):
    assistant_response: str = Field(..., description="AI text response or guidance instructions.")
    tool: str | None = Field(None, description="The name of the tool selected and run by the LLM.")
    structured_data: dict = Field(default={}, description="Extracted JSON data payload resulting from tool execution.")

@router.post("/chat", response_model=ChatResponse, status_code=status.HTTP_200_OK)
async def chat_copilot(request: ChatRequest):
    """
    FastAPI endpoint running the LangGraph AI Assistant Copilot.
    Parses prompts, classifies intents, maps tools, and returns structured responses.
    """
    try:
        # Run LangGraph workflow asynchronously
        result = await run_agent_workflow(message=request.message)
        
        # Check for execution error
        if result.get("errors"):
            print(f"Agent warning log: {result['errors']}")
            
        return ChatResponse(
            assistant_response=result.get("assistant_response") or "Processing completed.",
            tool=result.get("tool"),
            structured_data=result.get("structured_data") or {}
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI Agent execution failed. Details: {e}"
        )
