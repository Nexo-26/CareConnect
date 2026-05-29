from sqlalchemy import Column, String, DateTime, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.models.base import Base, CommonBase

class Appointment(Base, CommonBase):
    __tablename__ = "appointments"

    patient_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctor_id = Column(String(36), ForeignKey("doctor_profiles.id", ondelete="CASCADE"), nullable=False)
    scheduled_at = Column(DateTime, nullable=False)
    mode = Column(String(20), nullable=False, default="video") # video, audio, in_clinic
    status = Column(String(20), nullable=False, default="pending") # pending, confirmed, in_progress, completed, cancelled
    symptoms = Column(String, nullable=True)
    meeting_url = Column(String(500), nullable=True)
    total_fee = Column(Numeric(10, 2), nullable=False, default=0.00)

    # Relationships
    patient = relationship("User", back_populates="patient_appointments", foreign_keys=[patient_id])
    doctor = relationship("DoctorProfile", back_populates="appointments", foreign_keys=[doctor_id])
    prescription = relationship("Prescription", back_populates="appointment", uselist=False, cascade="all, delete-orphan")
    review = relationship("Review", back_populates="appointment", uselist=False, cascade="all, delete-orphan")
