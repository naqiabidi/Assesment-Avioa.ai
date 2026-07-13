import os
import sys
from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context
from dotenv import load_dotenv

# Add backend directory to sys.path so we can import app modules
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Load environment configurations from .env
load_dotenv(os.path.abspath(os.path.join(os.path.dirname(__file__), "../.env")))

# This is the Alembic Config object, which provides access to the .ini file
config = context.config

# Dynamically inject DATABASE_URL from .env file
db_url = os.getenv("DATABASE_URL")
if db_url:
    # URL encoded passwords (e.g. '@' as '%40') must be preserved.
    # Escape '%' as '%%' to satisfy configparser's interpolation engine rules
    escaped_db_url = db_url.replace("%", "%%")
    config.set_main_option("sqlalchemy.url", escaped_db_url)

# Interpret the config file for Python logging.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Import models declarative metadata for autogenerate support
from app.models import Base
target_metadata = Base.metadata

def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.
    Emits DDL statements directly to standard output.
    """
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online() -> None:
    """Run migrations in 'online' mode.
    Associates an active engine connection with the context.
    """
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection, 
            target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
