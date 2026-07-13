import datetime
from sqlalchemy.orm import Session
from app.database.session import SessionLocal, engine
from app.database.base import Base
from app.models.hcp import HCP
from app.models.interaction import Interaction

"""
Database Seeding script to populate the CRM database with initial sample data.
Inserts 5 HCPs and 10 Interactions.
"""

def seed_database():
    # Automatically create tables if they do not exist
    print("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    
    db: Session = SessionLocal()
    try:
        # Check if we already have HCP data to avoid duplicates
        if db.query(HCP).count() > 0:
            print("Database already contains data. Skipping seeding.")
            return

        print("Seeding Healthcare Professionals (HCPs)...")
        hcp1 = HCP(
            full_name="Dr. Sarah Jenkins",
            hospital="Mercy General Hospital",
            specialty="Cardiology",
            city="Boston",
            email="sarah.jenkins@mercy.com",
            phone="617-555-0143"
        )
        hcp2 = HCP(
            full_name="Dr. Robert Chen",
            hospital="City Health Center",
            specialty="Endocrinology",
            city="Chicago",
            email="rchen@cityhealth.org",
            phone="312-555-0188"
        )
        hcp3 = HCP(
            full_name="Dr. Emily Taylor",
            hospital="Valley Clinic",
            specialty="Internal Medicine",
            city="Seattle",
            email="etaylor@valleyclinic.com",
            phone="206-555-0122"
        )
        hcp4 = HCP(
            full_name="Dr. James Allison",
            hospital="Metro Heart Institute",
            specialty="Cardiology",
            city="New York",
            email="j.allison@metroheart.net",
            phone="212-555-0199"
        )
        hcp5 = HCP(
            full_name="Dr. Maria Garcia",
            hospital="Lakeside Medical Center",
            specialty="General Practice",
            city="Austin",
            email="mgarcia@lakesidemed.com",
            phone="512-555-0155"
        )

        db.add_all([hcp1, hcp2, hcp3, hcp4, hcp5])
        db.commit()
        
        # Refresh to get IDs
        db.refresh(hcp1)
        db.refresh(hcp2)
        db.refresh(hcp3)
        db.refresh(hcp4)
        db.refresh(hcp5)
        print("HCPs seeded successfully.")

        print("Seeding Interactions...")
        interactions = [
            # Dr. Sarah Jenkins
            Interaction(
                hcp_id=hcp1.id,
                interaction_date=datetime.date(2026, 7, 1),
                interaction_type="Visit",
                products_discussed=["CardiaShield", "Lipitor"],
                samples_given="5x CardiaShield Starter Pack",
                sentiment="Positive",
                meeting_summary="Discussed clinical trial results for CardiaShield. Dr. Jenkins was highly receptive and requested samples.",
                notes="Follow up with safety study data sheets by next week.",
                follow_up_date=datetime.date(2026, 7, 8)
            ),
            Interaction(
                hcp_id=hcp1.id,
                interaction_date=datetime.date(2026, 7, 5),
                interaction_type="Call",
                products_discussed=["CardiaShield"],
                samples_given=None,
                sentiment="Positive",
                meeting_summary="Followed up on renal safety data sheets. Dr. Jenkins was satisfied with findings.",
                notes="Plan in-person visit in August.",
                follow_up_date=datetime.date(2026, 8, 10)
            ),
            # Dr. Robert Chen
            Interaction(
                hcp_id=hcp2.id,
                interaction_date=datetime.date(2026, 7, 2),
                interaction_type="Visit",
                products_discussed=["Glucophage"],
                samples_given="2x Glucophage samples",
                sentiment="Neutral",
                meeting_summary="Regular check-in visit. Discussed patient adherence constraints.",
                notes="Dr. Chen mentioned rising patient co-pays for branded medications.",
                follow_up_date=None
            ),
            Interaction(
                hcp_id=hcp2.id,
                interaction_date=datetime.date(2026, 7, 4),
                interaction_type="Email",
                products_discussed=["Glucophage"],
                samples_given=None,
                sentiment="Neutral",
                meeting_summary="Emailed patient adherence brochures and trial data.",
                notes="Awaiting reply.",
                follow_up_date=None
            ),
            # Dr. Emily Taylor
            Interaction(
                hcp_id=hcp3.id,
                interaction_date=datetime.date(2026, 7, 3),
                interaction_type="Visit",
                products_discussed=["Norvasc", "Lipitor"],
                samples_given="10x Lipitor samples",
                sentiment="Positive",
                meeting_summary="Discussed combination efficacy profiles for geriatric patients.",
                notes="Representative plans to visit again next month.",
                follow_up_date=datetime.date(2026, 8, 3)
            ),
            Interaction(
                hcp_id=hcp3.id,
                interaction_date=datetime.date(2026, 7, 6),
                interaction_type="Call",
                products_discussed=["Lipitor"],
                samples_given=None,
                sentiment="Neutral",
                meeting_summary="Brief call to confirm delivery of supplemental clinical brochures.",
                notes="HCP confirmed receipt.",
                follow_up_date=None
            ),
            # Dr. James Allison
            Interaction(
                hcp_id=hcp4.id,
                interaction_date=datetime.date(2026, 7, 1),
                interaction_type="Visit",
                products_discussed=["CardiaShield", "Norvasc"],
                samples_given=None,
                sentiment="Negative",
                meeting_summary="Dr. Allison was extremely busy and cut the meeting short. Expressed concern over drug interaction risks.",
                notes="Need to compile and send drug interaction fact sheets.",
                follow_up_date=datetime.date(2026, 7, 10)
            ),
            Interaction(
                hcp_id=hcp4.id,
                interaction_date=datetime.date(2026, 7, 5),
                interaction_type="Email",
                products_discussed=["CardiaShield"],
                samples_given=None,
                sentiment="Neutral",
                meeting_summary="Sent drug interaction factsheets and clinical safety PDFs.",
                notes="HCP out of office auto-reply received.",
                follow_up_date=None
            ),
            # Dr. Maria Garcia
            Interaction(
                hcp_id=hcp5.id,
                interaction_date=datetime.date(2026, 7, 2),
                interaction_type="Visit",
                products_discussed=["Glucophage", "Norvasc"],
                samples_given="3x Norvasc samples",
                sentiment="Positive",
                meeting_summary="Discussed dosage guidelines for elderly patients. Dr. Garcia was highly interested in the low-dose formulation.",
                notes="Follow up with pediatric formulations brochure.",
                follow_up_date=datetime.date(2026, 7, 15)
            ),
            Interaction(
                hcp_id=hcp5.id,
                interaction_date=datetime.date(2026, 7, 6),
                interaction_type="Conference",
                products_discussed=["CardiaShield"],
                samples_given=None,
                sentiment="Positive",
                meeting_summary="Spoke briefly at the local Cardiology summit booth. Dr. Garcia is interested in scheduling a full clinic visit.",
                notes="Call office to set up clinic visit date.",
                follow_up_date=datetime.date(2026, 7, 20)
            )
        ]

        db.add_all(interactions)
        db.commit()
        print("Interactions seeded successfully.")
        print("Database seeding completed.")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
