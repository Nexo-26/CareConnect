from sqlalchemy import Column, String, Boolean
from sqlalchemy.orm import relationship
from backend.app.models.base import Base, CommonBase

class Specialisation(Base, CommonBase):
    __tablename__ = "specialisations"

    name = Column(String(100), nullable=False, unique=True, index=True)
    icon = Column(String(200), nullable=True) # Icon name or image URL
    is_active = Column(Boolean, default=True)

    # Relationships
    doctors = relationship("DoctorProfile", back_populates="specialisation")
