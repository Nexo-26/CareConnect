import sys
import os
from datetime import datetime, timedelta

# Append current directory to path so python can import app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.app.models.base import Base
from backend.app.utils.db import SessionLocal, engine
from backend.app.models.user import User, DoctorProfile
from backend.app.models.specialisation import Specialisation
from backend.app.models.appointment import Appointment
from backend.app.models.review import Review
from backend.app.utils.security import hash_password

def seed_database():
    print("Resetting database and running schema generation...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("Seeding specialisations...")
        specs = [
            Specialisation(name="Cardiology", icon="Heart"),
            Specialisation(name="Pediatrics", icon="Baby"),
            Specialisation(name="Dermatology", icon="Sparkles"),
            Specialisation(name="Neurology", icon="Brain"),
            Specialisation(name="Orthopedics", icon="Activity"),
            Specialisation(name="General Medicine", icon="Stethoscope")
        ]
        for s in specs:
            db.add(s)
        db.flush() # Populate IDs
        
        # Mapping for later
        spec_map = {s.name: s.id for s in specs}
        
        print("Seeding users...")
        # 1. Admin
        admin = User(
            name="System Admin",
            email="admin@careconnect.com",
            password_hash=hash_password("AdminPass@123"),
            phone="9999999999",
            role="admin"
        )
        db.add(admin)
        
        # 2. Patients
        patient1 = User(
            name="Rahul Kumar",
            email="rahul@gmail.com",
            password_hash=hash_password("SecurePass@123"),
            phone="9876543210",
            role="patient"
        )
        patient2 = User(
            name="Anjali Sharma",
            email="anjali@gmail.com",
            password_hash=hash_password("SecurePass@123"),
            phone="9876543211",
            role="patient"
        )
        db.add(patient1)
        db.add(patient2)
        db.flush()
        
        # 3. Doctors
        doc_user1 = User(
            name="Dr. Priya Mehta",
            email="priya@example.com",
            password_hash=hash_password("SecurePass@123"),
            phone="9876543212",
            role="doctor"
        )
        doc_user2 = User(
            name="Dr. Rohan Shah",
            email="rohan@example.com",
            password_hash=hash_password("SecurePass@123"),
            phone="9876543213",
            role="doctor"
        )
        doc_user3 = User(
            name="Dr. Sarah Jenkins",
            email="sarah@example.com",
            password_hash=hash_password("SecurePass@123"),
            phone="9876543214",
            role="doctor"
        )
        db.add(doc_user1)
        db.add(doc_user2)
        db.add(doc_user3)
        db.flush()
        
        # 4. Doctor Profiles
        dp1 = DoctorProfile(
            user_id=doc_user1.id,
            specialisation_id=spec_map["Cardiology"],
            qualification="MBBS, MD (Cardiology) - AIIMS",
            experience_years=12,
            consultation_fee=700.00,
            bio="Senior cardiologist with over 12 years of experience specializing in cardiovascular health, preventative cardiology, and heart failure management.",
            availability={
                "days": ["Monday", "Wednesday", "Friday"],
                "slots": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"]
            },
            is_approved=True,
            avg_rating=5.00,
            total_consultations=1
        )
        
        dp2 = DoctorProfile(
            user_id=doc_user2.id,
            specialisation_id=spec_map["Pediatrics"],
            qualification="MBBS, DCH (Pediatrics) - KEM Mumbai",
            experience_years=8,
            consultation_fee=500.00,
            bio="Compassionate pediatrician dedicated to child health care, child development diagnostics, and family counseling.",
            availability={
                "days": ["Tuesday", "Thursday", "Saturday"],
                "slots": ["10:00", "11:00", "12:00", "15:00", "16:00", "17:00"]
            },
            is_approved=True,
            avg_rating=4.00,
            total_consultations=1
        )
        
        dp3 = DoctorProfile(
            user_id=doc_user3.id,
            specialisation_id=spec_map["Neurology"],
            qualification="MBBS, DM (Neurology) - NIMHANS",
            experience_years=6,
            consultation_fee=900.00,
            bio="Specialist in neurological disorders, migraine treatments, and clinical neurophysiology research.",
            availability={
                "days": ["Monday", "Tuesday", "Thursday"],
                "slots": ["11:00", "12:00", "14:00", "15:00"]
            },
            is_approved=False, # Pending Admin approval
            avg_rating=0.00,
            total_consultations=0
        )
        db.add(dp1)
        db.add(dp2)
        db.add(dp3)
        db.flush()
        
        print("Seeding past completed appointments & reviews...")
        # Appointment 1
        appt1 = Appointment(
            patient_id=patient1.id,
            doctor_id=dp1.id,
            scheduled_at=datetime.utcnow() - timedelta(days=2),
            mode="video",
            status="completed",
            symptoms="Mild chest pain during workouts.",
            total_fee=dp1.consultation_fee
        )
        db.add(appt1)
        db.flush()
        
        rev1 = Review(
            appointment_id=appt1.id,
            patient_id=patient1.id,
            doctor_id=dp1.id,
            rating=5,
            comment="Dr. Priya was extremely patient, detailed, and clear with her diagnosis. Strongly recommended!"
        )
        db.add(rev1)
        
        # Appointment 2
        appt2 = Appointment(
            patient_id=patient2.id,
            doctor_id=dp2.id,
            scheduled_at=datetime.utcnow() - timedelta(days=1),
            mode="video",
            status="completed",
            symptoms="Child having mild fever and cold symptoms.",
            total_fee=dp2.consultation_fee
        )
        db.add(appt2)
        db.flush()
        
        rev2 = Review(
            appointment_id=appt2.id,
            patient_id=patient2.id,
            doctor_id=dp2.id,
            rating=4,
            comment="Very friendly doctor. My son felt very comfortable during the video consultation."
        )
        db.add(rev2)
        
        db.commit()
        print("Database successfully seeded!")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
