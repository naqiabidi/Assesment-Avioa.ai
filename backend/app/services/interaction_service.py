from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.interaction import Interaction
from app.models.hcp import HCP
from app.schemas.interaction import CreateInteraction, UpdateInteraction

class InteractionService:
    """
    Service Layer responsible for database operations and query logic surrounding HCP Interactions.
    Handles parent key checks.
    """
    
    @staticmethod
    def get_by_id(db: Session, interaction_id: int) -> Optional[Interaction]:
        return db.query(Interaction).filter(Interaction.id == interaction_id).first()

    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 100) -> List[Interaction]:
        return db.query(Interaction).offset(skip).limit(limit).all()

    @staticmethod
    def get_by_hcp(db: Session, hcp_id: int) -> List[Interaction]:
        return db.query(Interaction).filter(Interaction.hcp_id == hcp_id).all()

    @staticmethod
    def create(db: Session, interaction_data: CreateInteraction) -> Interaction:
        # Business logic validation: verify referenced HCP exists
        hcp_exists = db.query(HCP).filter(HCP.id == interaction_data.hcp_id).first()
        if not hcp_exists:
            raise ValueError(f"Foreign Key integrity failure: HCP with ID {interaction_data.hcp_id} does not exist.")

        db_interaction = Interaction(
            hcp_id=interaction_data.hcp_id,
            interaction_date=interaction_data.interaction_date,
            interaction_type=interaction_data.interaction_type,
            products_discussed=interaction_data.products_discussed,
            samples_given=interaction_data.samples_given,
            sentiment=interaction_data.sentiment,
            meeting_summary=interaction_data.meeting_summary,
            notes=interaction_data.notes,
            follow_up_date=interaction_data.follow_up_date
        )
        db.add(db_interaction)
        db.commit()
        db.refresh(db_interaction)
        return db_interaction

    @staticmethod
    def update(db: Session, interaction_id: int, interaction_data: UpdateInteraction) -> Optional[Interaction]:
        db_interaction = InteractionService.get_by_id(db, interaction_id)
        if not db_interaction:
            return None
        
        update_dict = interaction_data.model_dump(exclude_unset=True)
        
        # Verify hcp_id if provided in the update
        if 'hcp_id' in update_dict:
            hcp_exists = db.query(HCP).filter(HCP.id == update_dict['hcp_id']).first()
            if not hcp_exists:
                raise ValueError(f"Foreign Key integrity failure: HCP with ID {update_dict['hcp_id']} does not exist.")

        for key, value in update_dict.items():
            setattr(db_interaction, key, value)
            
        db.commit()
        db.refresh(db_interaction)
        return db_interaction

    @staticmethod
    def delete(db: Session, interaction_id: int) -> bool:
        db_interaction = InteractionService.get_by_id(db, interaction_id)
        if not db_interaction:
            return False
            
        db.delete(db_interaction)
        db.commit()
        return True
