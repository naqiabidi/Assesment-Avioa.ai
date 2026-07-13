from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base

class Interaction(Base):
    """
    SQLAlchemy Model representing visits, calls, or correspondence log records.
    """
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id", ondelete="CASCADE"), nullable=False)
    
    interaction_date = Column(Date, nullable=False)
    interaction_type = Column(String, nullable=False)  # Visit, Call, Email, Conference
    products_discussed = Column(JSON, nullable=False)   # Array of strings
    samples_given = Column(String, nullable=True)
    sentiment = Column(String, nullable=False)          # Positive, Neutral, Negative
    meeting_summary = Column(String, nullable=True)
    notes = Column(String, nullable=True)
    follow_up_date = Column(Date, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    hcp = relationship("HCP", back_populates="interactions")
