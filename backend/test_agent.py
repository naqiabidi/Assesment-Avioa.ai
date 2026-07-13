import asyncio
import sys
import os

sys.path.insert(0, os.getcwd())

from app.langgraph.agent import run_agent_workflow
from app.database.session import SessionLocal
from app.models.hcp import HCP
from app.models.interaction import Interaction

async def test():
    # Verify we have Dr. Sharma and Dr. Mehta in the database
    db = SessionLocal()
    try:
        sharma = db.query(HCP).filter(HCP.full_name == "Dr. Sharma").first()
        if not sharma:
            sharma = HCP(full_name="Dr. Sharma", hospital="Apollo Hospital", specialty="Cardiology", city="Mumbai", email="sharma@apollo.com")
            db.add(sharma)
            db.commit()
            db.refresh(sharma)
            print("Created Dr. Sharma")
        else:
            print("Found Dr. Sharma")
            
        mehta = db.query(HCP).filter(HCP.full_name == "Dr. Mehta").first()
        if not mehta:
            mehta = HCP(full_name="Dr. Mehta", hospital="Apollo Hospital", specialty="Cardiology", city="Mumbai", email="mehta@apollo.com")
            db.add(mehta)
            db.commit()
            db.refresh(mehta)
            print("Created Dr. Mehta")
        else:
            print("Found Dr. Mehta")
    finally:
        db.close()

    thread_id = "test-session-123"
    
    print("\n--- TURN 1: LOG INTERACTION ---")
    log_query = "Log a visit with Dr. Sharma on 2026-07-08. Sentiment is positive. CardioX was discussed."
    res1 = await run_agent_workflow(message=log_query, thread_id=thread_id)
    print("Turn 1 response:", res1)
    
    print("\n--- TURN 2: EDIT INTERACTION ---")
    edit_query = "Please update the previous interaction. The doctor's name should be Dr. Mehta instead of Dr. Sharma."
    res2 = await run_agent_workflow(message=edit_query, thread_id=thread_id)
    print("Turn 2 response:", res2)

if __name__ == "__main__":
    asyncio.run(test())
