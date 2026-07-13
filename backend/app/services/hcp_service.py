from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.hcp import HCP
from app.schemas.hcp import CreateHCP, UpdateHCP

class HCPService:
    """
    Service Layer responsible for database operations and query logic surrounding HCPs.
    Separates web request handling from database transactions.
    """
    
    @staticmethod
    def get_by_id(db: Session, hcp_id: int) -> Optional[HCP]:
        return db.query(HCP).filter(HCP.id == hcp_id).first()

    @staticmethod
    def get_by_email(db: Session, email: str) -> Optional[HCP]:
        return db.query(HCP).filter(HCP.email == email).first()

    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 100) -> List[HCP]:
        return db.query(HCP).offset(skip).limit(limit).all()

    @staticmethod
    def create(db: Session, hcp_data: CreateHCP) -> HCP:
        # Create DB instance
        db_hcp = HCP(
            full_name=hcp_data.full_name,
            hospital=hcp_data.hospital,
            specialty=hcp_data.specialty,
            city=hcp_data.city,
            email=hcp_data.email,
            phone=hcp_data.phone
        )
        db.add(db_hcp)
        db.commit()
        db.refresh(db_hcp)
        return db_hcp

    @staticmethod
    def update(db: Session, hcp_id: int, hcp_data: UpdateHCP) -> Optional[HCP]:
        db_hcp = HCPService.get_by_id(db, hcp_id)
        if not db_hcp:
            return None
        
        # Merge update details dynamically
        update_dict = hcp_data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(db_hcp, key, value)
            
        db.commit()
        db.refresh(db_hcp)
        return db_hcp

    @staticmethod
    def delete(db: Session, hcp_id: int) -> bool:
        db_hcp = HCPService.get_by_id(db, hcp_id)
        if not db_hcp:
            return False
            
        db.delete(db_hcp)
        db.commit()
        return True
