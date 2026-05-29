from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime, date

class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6)
    phone: Optional[str] = Field(None, max_length=20)
    role: str = Field(..., pattern="^(patient|doctor)$")

    # Doctor-specific fields (optional during base registration, but verified if role is 'doctor')
    qualification: Optional[str] = None
    specialisation_id: Optional[str] = None
    experience_years: Optional[int] = Field(None, ge=0)
    consultation_fee: Optional[float] = Field(None, ge=0.0)

    @field_validator("qualification", "specialisation_id", "consultation_fee")
    @classmethod
    def check_doctor_fields(cls, v, info):
        # We can validate role conditionally in controller logic or custom validator
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class VerifyOTP(BaseModel):
    key: str # email or phone number
    code: str = Field(..., min_length=6, max_length=6)

class ResendOTP(BaseModel):
    key: str

class TokenRefresh(BaseModel):
    refresh_token: str

class DoctorProfileUpdate(BaseModel):
    qualification: Optional[str] = None
    experience_years: Optional[int] = Field(None, ge=0)
    consultation_fee: Optional[float] = Field(None, ge=0.0)
    bio: Optional[str] = None

class DoctorAvailabilityUpdate(BaseModel):
    availability: Dict[str, List[str]] # e.g. {"days": ["Monday", ...], "slots": ["09:00", ...]}

class AppointmentCreate(BaseModel):
    doctor_id: str
    scheduled_at: datetime
    mode: str = Field(..., pattern="^(video|audio|in_clinic)$")
    symptoms: Optional[str] = None

class AppointmentStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(confirmed|in_progress|completed|cancelled)$")

class PrescriptionItemCreate(BaseModel):
    medicine_name: str
    dosage: str
    frequency: str
    duration: str

class PrescriptionCreate(BaseModel):
    appointment_id: str
    notes: Optional[str] = None
    follow_up_date: Optional[date] = None
    items: List[PrescriptionItemCreate]

class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None

class SpecialisationCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    icon: Optional[str] = None
