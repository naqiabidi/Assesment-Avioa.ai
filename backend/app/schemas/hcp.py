from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class HCPBase(BaseModel):
    full_name: str = Field(..., min_length=1, description="HCP Full Name")
    hospital: str = Field(..., min_length=1, description="Hospital / Clinic Name")
    specialty: str = Field(..., min_length=1, description="Physician Specialty")
    city: str = Field(..., min_length=1, description="Location City")
    email: EmailStr = Field(..., description="Unique Email Address")
    phone: Optional[str] = Field(None, description="Contact Phone Number")

class CreateHCP(HCPBase):
    pass

class UpdateHCP(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1)
    hospital: Optional[str] = Field(None, min_length=1)
    specialty: Optional[str] = Field(None, min_length=1)
    city: Optional[str] = Field(None, min_length=1)
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

class HCPResponse(HCPBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
