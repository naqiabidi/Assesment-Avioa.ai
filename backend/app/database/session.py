from sqlalchemy.orm import sessionmaker
from app.database.connection import engine

"""
SQLAlchemy Session maker and FastAPI dependency injector.
"""

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

def get_db():
    """
    FastAPI dependency yielding isolated database sessions per request.
    Closes the session upon request lifecycle resolution.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
