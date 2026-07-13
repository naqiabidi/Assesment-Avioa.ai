from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.schemas.hcp import CreateHCP, UpdateHCP, HCPResponse
from app.services.hcp_service import HCPService

router = APIRouter()

@router.post("/", response_model=HCPResponse, status_code=status.HTTP_201_CREATED)
def create_hcp(hcp: CreateHCP, db: Session = Depends(get_db)):
    """
    Create a new Healthcare Professional (HCP) record.
    Checks for email conflicts before database insert.
    """
    existing_hcp = HCPService.get_by_email(db, hcp.email)
    if existing_hcp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An HCP with email '{hcp.email}' is already registered."
        )
    return HCPService.create(db, hcp)

@router.get("/", response_model=List[HCPResponse])
def list_hcps(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    List all registered Healthcare Professionals. Supports pagination.
    """
    return HCPService.get_all(db, skip=skip, limit=limit)

@router.get("/{hcp_id}", response_model=HCPResponse)
def get_hcp(hcp_id: int, db: Session = Depends(get_db)):
    """
    Fetch a single HCP profile by database ID.
    """
    db_hcp = HCPService.get_by_id(db, hcp_id)
    if not db_hcp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"HCP with ID {hcp_id} not found."
        )
    return db_hcp

@router.put("/{hcp_id}", response_model=HCPResponse)
def update_hcp(hcp_id: int, hcp_update: UpdateHCP, db: Session = Depends(get_db)):
    """
    Update details of an existing HCP profile.
    """
    db_hcp = HCPService.update(db, hcp_id, hcp_update)
    if not db_hcp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"HCP with ID {hcp_id} not found."
        )
    return db_hcp

@router.delete("/{hcp_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_hcp(hcp_id: int, db: Session = Depends(get_db)):
    """
    Delete an HCP profile from the system. Cascades to associated interactions.
    """
    deleted = HCPService.delete(db, hcp_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"HCP with ID {hcp_id} not found."
        )
    return None
