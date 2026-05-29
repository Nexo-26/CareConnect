from sqlalchemy import Column, String, Boolean, Integer, Numeric, JSON, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.models.base import Base, CommonBase

class User(Base, CommonBase):
    __tablename__ = "users"

    name = Column(String(120), nullable=False)
    email = Column(String(200), nullable=False, unique=True, index=True)
    password_hash = Column(String(256), nullable=False)
    phone = Column(String(20), nullable=True)
    role = Column(String(20), nullable=False, default="patient") # patient, doctor, admin
    is_active = Column(Boolean, default=True)

    # Relationships
    doctor_profile = relationship("DoctorProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    patient_appointments = relationship("Appointment", back_populates="patient", foreign_keys="[Appointment.patient_id]")
    reviews = relationship("Review", back_populates="patient")

class DoctorProfile(Base, CommonBase):
    __tablename__ = "doctor_profiles"

    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    specialisation_id = Column(String(36), ForeignKey("specialisations.id", ondelete="SET NULL"), nullable=True)
    qualification = Column(String(200), nullable=False)
    experience_years = Column(Integer, default=0)
    consultation_fee = Column(Numeric(10, 2), nullable=False, default=0.00)
    availability = Column(JSON, nullable=True) # {"days": ["Monday", ...], "slots": ["09:00", ...]}
    bio = Column(String, nullable=True)
    is_approved = Column(Boolean, default=False)
    avg_rating = Column(Numeric(3, 2), default=0.00)
    total_consultations = Column(Integer, default=0)

    # Relationships
    user = relationship("User", back_populates="doctor_profile")
    specialisation = relationship("Specialisation", back_populates="doctors")
    appointments = relationship("Appointment", back_populates="doctor", foreign_keys="[Appointment.doctor_id]")
    reviews = relationship("Review", back_populates="doctor")
