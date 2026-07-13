# AI-First Pharmaceutical CRM - HCP Interaction Logger

An enterprise-grade, production-quality AI-First CRM application for pharmaceutical field representatives, built using React, FastAPI, SQLAlchemy, PostgreSQL, and LangGraph.

This dashboard empowers medical representatives to log physician interactions, review history profiles, search HCPs with autocomplete, and filter logs. The layout splits into an Interaction Form (left) and an AI Assistant Copilot Panel (right).

---

## Technical Stack

- **Frontend**: React 18, Redux Toolkit (state management), React Router v6, Axios, Vanilla CSS (CSS Modules), Google Inter Font.
- **Backend**: Python 3.11+, FastAPI, SQLAlchemy 2.0 (ORM), PostgreSQL, Pydantic v2, Alembic, Uvicorn, Python-Dotenv.
- **AI Agent**: LangGraph (state machine workflow orchestration), LangChain, Groq Cloud API, `llama-3.3-70b-versatile` model.

---

## Project Folder Structure

```
crm-ai/
│
├── frontend/                     # React Single Page Application (Vite)
│   ├── src/
│   │   ├── components/           # Reusable components (Form, Chat, Toast, Cards)
│   │   ├── pages/                # Split-screen interaction log views
│   │   ├── redux/                # Slices (auth, chat, interaction, toasts) and store
│   │   ├── services/             # Axios API services client (chatService, interactionService)
│   │   ├── styles/               # Global colors themes variables
│   │   └── App.jsx               # Routes setup & root Toast container
│   ├── package.json
│   └── vite.config.js
│
├── backend/                      # Python ASGI REST API Application
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes/           # REST endpoints (health, hcp, interactions, chat)
│   │   │   └── router.py
│   │   ├── config/               # Settings environment configuration parser
│   │   ├── database/             # SQLAlchemy engine connections and sessions
│   │   ├── models/               # SQLAlchemy ORM declarations (HCP, Interaction)
│   │   ├── schemas/              # Pydantic validation structures
│   │   ├── services/             # Transaction CRUD service layers
│   │   ├── langgraph/            # AI StateGraphs nodes, tools, prompts, and routers
│   │   └── main.py               # Main entry point (CORS, error handers, startup checks)
│   ├── alembic/                  # Schemas database migrations tracking
│   ├── .env                      # Local credential variables
│   ├── alembic.ini
│   ├── requirements.txt
│   └── seed.py                   # Data seeding script
```

---

## Installation & Setup

### 1. Database Setup (PostgreSQL)
1. Verify PostgreSQL is installed and running on port `5432`.
2. Create the target application database:
   ```sql
   CREATE DATABASE crm_db;
   ```

### 2. Backend Setup
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Copy the environment configuration template:
   ```bash
   cp .env.example .env
   ```
4. Update `.env` credentials. Set your database username/password and Groq API Key:
   ```env
   DATABASE_URL=postgresql://postgres:naqi%4018@localhost:5432/crm_db
   APP_NAME=Pharma CRM AI
   DEBUG=True
   GROQ_API_KEY=your_groq_api_key_here
   GROQ_MODEL=llama-3.3-70b-versatile
   ```
   *Note: Special characters in DB password (such as `@` in `naqi@18`) must be URL-encoded as `%40` in the connection string.*

5. Apply database migrations using Alembic:
   ```bash
   python -m alembic upgrade head
   ```
6. Seed database with HCPs and Interactions:
   ```bash
   python seed.py
   ```

### 3. Frontend Setup
1. Navigate to the `frontend/` directory:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```

---

## Running the Application

### 1. Start the Backend Server
From the `backend/` folder, run:
```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- Interactive API documentation will be available at: `http://localhost:8000/docs`
- Health status check at: `http://localhost:8000/health`

### 2. Start the Frontend Server
From the `frontend/` folder, run:
```bash
npm run dev
```
Open `http://localhost:3000/` (or `http://localhost:5173/`) in your browser.

---

## E2E Testing Scenarios

1. **Auto-Fill visit description**:
   In the Chat box, type:
   > Today I met Dr Sharma. He liked CardioX and requested two sample packs. Please follow up next Friday.
   
   *Result*: AI parses details (Sentiment: Positive, Products: CardioX, Samples: 2, etc.) and auto-fills fields on the form.
   
2. **Form Edit updates**:
   Type in the Chat box:
   > Actually it was Dr Mehta.
   
   *Result*: Only the HCP Name field updates to `Dr Mehta`, leaving all other fields unchanged.
   
3. **Database logs save**:
   Click **Save Interaction**. The app resolves/creates the doctor on-the-fly and stores the log inside your PostgreSQL database.
