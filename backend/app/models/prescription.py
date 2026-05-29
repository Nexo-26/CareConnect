from sqlalchemy import Column, String, Date, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.models.base import Base, CommonBase

class Prescription(Base, CommonBase):
    __tablename__ = "prescriptions"

    appointment_id = Column(String(36), ForeignKey("appointments.id", ondelete="CASCADE"), unique=True, nullable=False)
    doctor_id = Column(String(36), ForeignKey("doctor_profiles.id", ondelete="CASCADE"), nullable=False)
    patient_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    notes = Column(String, nullable=True)
    follow_up_date = Column(Date, nullable=True)

    # Relationships
    appointment = relationship("Appointment", back_populates="prescription")
    doctor_user = relationship("DoctorProfile", foreign_keys=[doctor_id])
    patient_user = relationship("User", foreign_keys=[patient_id])
    items = relationship("PrescriptionItem", back_populates="prescription", cascade="all, delete-orphan")

class PrescriptionItem(Base, CommonBase):
    __tablename__ = "prescription_items"

    prescription_id = Column(String(36), ForeignKey("prescriptions.id", ondelete="CASCADE"), nullable=False)
    medicine_name = Column(String(200), nullable=False)
    dosage = Column(String(100), nullable=False) # e.g. 500mg, 1 tablet
    frequency = Column(String(100), nullable=False) # e.g. 1-0-1, daily
    duration = Column(String(100), nullable=False) # e.g. 5 days, 1 month

    # Relationships
    prescription = relationship("Prescription", back_populates="items")
