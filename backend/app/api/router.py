from fastapi import APIRouter
from app.api.routes import hcp, interaction, chat

# Create master router namespace
api_router = APIRouter()

api_router.include_router(hcp.router, prefix="/hcp", tags=["HCP Profiles"])
api_router.include_router(interaction.router, prefix="/interactions", tags=["Interaction Logs"])
api_router.include_router(chat.router, tags=["AI Chat Assistant"])
