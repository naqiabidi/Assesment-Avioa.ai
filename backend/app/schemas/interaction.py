from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Literal
from datetime import date, datetime

class InteractionBase(BaseModel):
    hcp_id: int = Field(..., description="ID of the HCP associated with the interaction")
    interaction_date: date = Field(..., description="Date of the visit/call")
    interaction_type: Literal["Visit", "Call", "Email", "Conference"] = Field(
        ..., 
        description="Type of interaction: Visit, Call, Email, or Conference"
    )
    products_discussed: List[str] = Field(
        default=[], 
        description="Array of product names discussed during the visit"
    )
    samples_given: Optional[str] = Field(None, description="Details of samples distributed")
    sentiment: Literal["Positive", "Neutral", "Negative"] = Field(
        ..., 
        description="Physician sentiment: Positive, Neutral, or Negative"
    )
    meeting_summary: Optional[str] = Field(None, description="Brief summary of discussion")
    notes: Optional[str] = Field(None, description="Internal follow-up notes")
    follow_up_date: Optional[date] = Field(None, description="Date of scheduled next action")

    @field_validator('products_discussed')
    @classmethod
    def validate_products(cls, val):
        if not isinstance(val, list):
            raise ValueError("products_discussed must be a list of strings")
        return val

class CreateInteraction(InteractionBase):
    pass

class UpdateInteraction(BaseModel):
    hcp_id: Optional[int] = None
    interaction_date: Optional[date] = None
    interaction_type: Optional[Literal["Visit", "Call", "Email", "Conference"]] = None
    products_discussed: Optional[List[str]] = None
    samples_given: Optional[str] = None
    sentiment: Optional[Literal["Positive", "Neutral", "Negative"]] = None
    meeting_summary: Optional[str] = None
    notes: Optional[str] = None
    follow_up_date: Optional[date] = None

class InteractionResponse(InteractionBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
