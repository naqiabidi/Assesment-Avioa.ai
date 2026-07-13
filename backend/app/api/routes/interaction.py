from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.schemas.interaction import CreateInteraction, UpdateInteraction, InteractionResponse
from app.services.interaction_service import InteractionService

router = APIRouter()

@router.post("/", response_model=InteractionResponse, status_code=status.HTTP_201_CREATED)
def create_interaction(interaction: CreateInteraction, db: Session = Depends(get_db)):
    """
    Log a new interaction with an HCP.
    Validates that the associated hcp_id exists before creation.
    """
    try:
        return InteractionService.create(db, interaction)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/", response_model=List[InteractionResponse])
def list_interactions(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    List all recorded interactions. Supports pagination.
    """
    return InteractionService.get_all(db, skip=skip, limit=limit)

@router.get("/{interaction_id}", response_model=InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """
    Fetch a single interaction record by database ID.
    """
    db_interaction = InteractionService.get_by_id(db, interaction_id)
    if not db_interaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Interaction record with ID {interaction_id} not found."
        )
    return db_interaction

@router.put("/{interaction_id}", response_model=InteractionResponse)
def update_interaction(
    interaction_id: int, 
    interaction_update: UpdateInteraction, 
    db: Session = Depends(get_db)
):
    """
    Update details of an existing interaction log.
    """
    try:
        db_interaction = InteractionService.update(db, interaction_id, interaction_update)
        if not db_interaction:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Interaction record with ID {interaction_id} not found."
            )
        return db_interaction
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.delete("/{interaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """
    Remove an interaction record from database history.
    """
    deleted = InteractionService.delete(db, interaction_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Interaction record with ID {interaction_id} not found."
        )
    return None
