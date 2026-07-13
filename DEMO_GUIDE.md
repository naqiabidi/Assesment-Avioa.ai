# Pharma CRM AI - Step-by-Step Demo Recording Guide

This document lists the exact sequence of steps to demonstrate the full capabilities of the CRM HCP Interaction Logger, suitable for recording a screencast, evaluation walkthrough, or live testing session.

---

## Prerequisites
Ensure the application is running locally:
1. **Backend Server**: Active on `http://127.0.0.1:8000` (PostgreSQL `crm_db` connected).
2. **Frontend App**: Open in the browser at `http://localhost:3000/`.

---

## Demo Flow Sequence

### Step 1: Start Applications & Initialize state
- Open two terminal tabs:
  - Backend: `cd backend && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload`
  - Frontend: `cd frontend && npm run dev`
- Launch the browser and go to `http://localhost:3000/`.
- Point out the clean split-screen SaaS layout (Left panel: **Workspace Registry** tabs; Right panel: **AI Assistant** chat panel).
- Verify that a success toast appears showing **"Draft restored..."** if there is a draft, or reset the form using the **"Clear Form"** button to start fresh.

### Step 2: Test AI Interaction Auto-logging
- In the Chat textarea, type or click the suggestion chips to input:
  > Today I met Dr Sharma. He liked CardioX and requested two sample packs. Please follow up next Friday.
- Click **Send**.
- Watch for:
  - Send button disables.
  - Chat Bubble displays the message with **"Sending..."** status, which updates to **"Delivered"**.
  - Animated typing bubble ("Thinking...") appears.
  - Success Toast: **"CRM form updated from AI analysis."**
  - **"Smart AI Recommendations"** card updates below the chat showing Priority, Action items, and suggested documents.
  - Interaction Form on the left is auto-populated with:
    - **HCP Name**: `Dr Sharma`
    - **Hospital**: `Apollo Hospital`
    - **Products Discussed**: `CardioX` (in products array)
    - **Samples Given**: `2`
    - **Sentiment**: `Positive`
    - **Follow-up Date**: Auto-resolved date matching next Friday (e.g. `2026-07-17`).

### Step 3: Test Dynamic Form Updates (Edit Flow)
- Type in the Chat textarea:
  > Actually it was Dr Mehta.
- Click **Send**.
- Watch for:
  - Assistant responds confirming the doctor name update.
  - **Only the Doctor/HCP Name** field updates from `Dr Sharma` to `Dr Mehta`.
  - All other fields (Hospital, Date, Products, Sentiment, Samples) remain exactly as previously populated, demonstrating non-destructive form patching.

### Step 4: Validate Autocomplete HCP Search
- On the left form, click the **HCP Name** input and delete `Dr Mehta`.
- Type: `Sarah`.
- Look at the autocomplete combobox suggestions showing `Dr. Sarah Jenkins (Cardiology)`.
- Click on `Dr. Sarah Jenkins`.
- Verify the form updates Specialty to `Cardiology` and Hospital to `Mercy General Hospital` automatically.

### Step 5: Test Form Field Validation
- Set the **Interaction Date** to a future date (e.g., next month).
- Click **Save Interaction**.
- Watch for:
  - Form checks block submission.
  - Validation highlights show up around the date field.
  - Toast notification alerts: *"Form validation failed. Please check required fields."*
- Set the date back to today's date and verify highlights clear.

### Step 6: Save Interaction to Database
- Click **Save Interaction**.
- Watch for:
  - Save button shows **"Saving..."**.
  - Toast Notification: **"Interaction saved successfully..."**
  - Left Form clears (resets fields).
  - Right Chat history remains intact.

### Step 7: Verify Database & Logs History
- Select the **📂 HCP History & Filters** tab on the left workspace panel.
- Search Doctor Name: `Sarah` or `Mehta`.
- Toggle the collapsible log items to inspect details (Sentiment, products, summaries).
- Go to the **📊 Export Registry** tab.
- Click **Export CSV** to download the interactions spreadsheet, demonstrating data export capability.

### Step 8: Swagger API Review
- Navigate to `http://localhost:8000/docs`.
- Show descriptions, inputs, outputs, and validation schemas for HCP profiles, interactions, and AI chat.
