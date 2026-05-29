from sqlalchemy import Column, String, Integer, CheckConstraint, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.models.base import Base, CommonBase

class Review(Base, CommonBase):
    __tablename__ = "reviews"
    __table_args__ = (
        CheckConstraint('rating >= 1 AND rating <= 5', name='check_rating_range'),
    )

    appointment_id = Column(String(36), ForeignKey("appointments.id", ondelete="CASCADE"), unique=True, nullable=False)
    patient_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctor_id = Column(String(36), ForeignKey("doctor_profiles.id", ondelete="CASCADE"), nullable=False)
    rating = Column(Integer, nullable=False) # CheckConstraint ensures 1 to 5
    comment = Column(String, nullable=True)

    # Relationships
    appointment = relationship("Appointment", back_populates="review")
    patient = relationship("User", back_populates="reviews", foreign_keys=[patient_id])
    doctor = relationship("DoctorProfile", back_populates="reviews", foreign_keys=[doctor_id])
