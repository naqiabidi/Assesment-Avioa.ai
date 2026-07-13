from sqlalchemy.orm import declarative_base

"""
SQLAlchemy Declarative Base.
All DB models will inherit from this Base instance to register with the metadata catalogs.
"""

Base = declarative_base()
