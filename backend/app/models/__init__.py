# Models Package Entry
# Import all database models here to register them with SQLAlchemy declarative metadata

from app.database.base import Base
from app.models.hcp import HCP
from app.models.interaction import Interaction

__all__ = ["Base", "HCP", "Interaction"]
