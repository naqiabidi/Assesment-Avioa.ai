from sqlalchemy import create_engine
from app.config.settings import settings

"""
SQLAlchemy Engine Connection Pool configuration.
Establishes connection lifecycle hooks with PostgreSQL database.
"""

# Mask credentials in logs for security
db_host_log = settings.DATABASE_URL.split("@")[-1] if "@" in settings.DATABASE_URL else settings.DATABASE_URL
print(f"Connecting to database at {db_host_log}...")

try:
    # Initialize SQLAlchemy connection engine with pooling settings
    engine = create_engine(
        settings.DATABASE_URL,
        pool_pre_ping=True,  # Health check connections on borrow
        pool_size=10,        # Default pool size
        max_overflow=20,      # Overflow connections allowed under high load
        pool_recycle=1800,   # Recycle connections after 30 minutes
    )
    
    # Verify connection immediately
    with engine.connect() as connection:
        pass
    print("PostgreSQL database connection verified successfully.")

except Exception as e:
    # Handle connection failures gracefully instead of crashing the process
    print(f"\n[DATABASE CONNECTION ERROR] Failed to connect to PostgreSQL database.")
    print(f"Error Details: {e}\n")
    
    # Fallback to direct engine init so references do not throw NameError
    engine = create_engine(settings.DATABASE_URL)
