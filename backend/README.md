# Pharma CRM AI - Backend Application Foundation

This is the FastAPI backend application foundation for the pharmaceutical field representative CRM. It integrates with PostgreSQL using SQLAlchemy ORM, loads environment settings via python-dotenv, validates models via Pydantic v2, and manages schema updates via Alembic.

## Required Python Packages

The core dependencies are listed in `requirements.txt`:
- **FastAPI**: Modern, high-performance web framework for APIs.
- **Uvicorn**: Lightweight ASGI web server.
- **SQLAlchemy 2.0**: Database ORM library.
- **Psycopg2-Binary**: PostgreSQL database adapter.
- **Pydantic v2 / Pydantic-Settings**: Schema validation and settings parser.
- **Python-Dotenv**: Loads environment configs.
- **Alembic**: Database migrations management.
- **Email-Validator**: Validates email structures inside Pydantic.

## PostgreSQL Setup Instructions

1. Ensure your PostgreSQL server is installed and running on port `5432`.
2. Create the target application database (using pgAdmin or `psql` shell):
   ```sql
   CREATE DATABASE crm_db;
   ```

## How to Configure the `.env` File

1. Copy the environment configuration template:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in the database URL and keys. Special characters (such as `@` in passwords) must be URL-encoded (e.g., `naqi@18` is encoded as `naqi%4018`):
   ```env
   DATABASE_URL=postgresql://postgres:naqi%4018@localhost:5432/crm_db
   APP_NAME=Pharma CRM AI
   DEBUG=True
   GROQ_API_KEY=your_groq_api_key_here
   ```

## How to Run Alembic Migrations

Migrations are dynamically configured to read the `DATABASE_URL` from your `.env` file.

1. Generate the migration revision files (already pre-generated in development):
   ```bash
   python -m alembic revision --autogenerate -m "Initial migration"
   ```
2. Apply the migrations to create the database schemas in your local PostgreSQL:
   ```bash
   python -m alembic upgrade head
   ```

## How to Start the FastAPI Server

Launch the ASGI server using Uvicorn:
```bash
python -m uvicorn app.main:app --reload
```
Once started, you can access the interactive Swagger API documentation at:
`http://localhost:8000/docs`

## Database Seeding & Verification

- To seed the PostgreSQL database with **5 HCPs** and **10 Interaction logs**:
  ```bash
  python seed.py
  ```
- To verify that the database is connected and records exist:
  ```bash
  python C:\Users\Win\.gemini\antigravity-ide\scratch\test_db.py
  ```
