from fastapi import APIRouter, Depends, Body
from sqlalchemy.orm import Session
from backend.app.utils.db import get_db
from backend.app.utils.validators import AppointmentCreate, AppointmentStatusUpdate, ReviewCreate
from backend.app.controllers.appointment_ctrl import AppointmentController
from backend.app.middleware.jwt_middleware import get_current_user
from backend.app.middleware.rbac import role_required
from backend.app.models.user import User

appointment_router = APIRouter(tags=["Appointments"])

@appointment_router.post("/appointments")
def book_appointment(
    data: AppointmentCreate,
    current_user: User = Depends(role_required("patient")),
    db: Session = Depends(get_db)
):
    return AppointmentController.book_appointment(db, current_user, data)

@appointment_router.get("/appointments/my")
def get_my_appointments(
    current_user: User = Depends(role_required("patient")),
    db: Session = Depends(get_db)
):
    return AppointmentController.get_patient_appointments(db, current_user)

@appointment_router.get("/appointments/doctor")
def get_incoming_appointments(
    current_user: User = Depends(role_required("doctor")),
    db: Session = Depends(get_db)
):
    return AppointmentController.get_doctor_appointments(db, current_user)

@appointment_router.patch("/appointments/{appt_id}/status")
def update_status(
    appt_id: str,
    data: AppointmentStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return AppointmentController.update_appointment_status(db, appt_id, data.status, current_user)

@appointment_router.delete("/appointments/{appt_id}")
def cancel_appointment(
    appt_id: str,
    current_user: User = Depends(role_required("patient")),
    db: Session = Depends(get_db)
):
    return AppointmentController.cancel_appointment(db, appt_id, current_user)

@appointment_router.post("/appointments/{appt_id}/review")
def submit_review(
    appt_id: str,
    data: ReviewCreate,
    current_user: User = Depends(role_required("patient")),
    db: Session = Depends(get_db)
):
    return AppointmentController.submit_review(db, appt_id, current_user, data)

@appointment_router.get("/appointments/{appt_id}/meeting")
def get_meeting_room(
    appt_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return AppointmentController.get_or_create_meeting_room(db, appt_id, current_user)
