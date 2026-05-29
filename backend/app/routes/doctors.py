from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from backend.app.utils.db import get_db
from backend.app.utils.validators import DoctorProfileUpdate, DoctorAvailabilityUpdate
from backend.app.controllers.doctor_ctrl import DoctorController
from backend.app.middleware.jwt_middleware import get_current_user
from backend.app.middleware.rbac import role_required
from backend.app.models.user import User
from backend.app.models.specialisation import Specialisation
from backend.app.utils.response import success_response
from typing import Optional

doctor_router = APIRouter(tags=["Doctors"])

@doctor_router.get("/specialisations")
def list_specialisations(db: Session = Depends(get_db)):
    specs = db.query(Specialisation).filter(Specialisation.is_active == True).all()
    results = [{"id": s.id, "name": s.name, "icon": s.icon} for s in specs]
    return success_response(data=results, message="Specialisations retrieved")

@doctor_router.get("/doctors")
def list_doctors(
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    specialisation_id: Optional[str] = Query(None),
    min_fee: Optional[float] = Query(None, ge=0.0),
    max_fee: Optional[float] = Query(None, ge=0.0),
    min_experience: Optional[int] = Query(None, ge=0),
    sort: str = Query("avg_rating"), # avg_rating | fee | experience
    order: str = Query("desc"), # asc | desc
    q: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    return DoctorController.list_doctors(
        db, page, per_page, specialisation_id, min_fee, max_fee, min_experience, sort, order, q
    )

@doctor_router.get("/doctors/search")
def search_doctors(
    q: Optional[str] = Query(""),
    specialisation_id: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    # Search is a shortcut to the main list with custom defaults
    return DoctorController.list_doctors(
        db, 1, 50, specialisation_id, None, None, None, "avg_rating", "desc", q
    )

@doctor_router.get("/doctors/dashboard")
def get_doctor_dashboard(
    current_user: User = Depends(role_required("doctor")),
    db: Session = Depends(get_db)
):
    return DoctorController.get_dashboard(db, current_user)

@doctor_router.get("/doctors/{doctor_id}")
def get_doctor_detail(doctor_id: str, db: Session = Depends(get_db)):
    return DoctorController.get_doctor_detail(db, doctor_id)

@doctor_router.get("/doctors/{doctor_id}/availability")
def get_doctor_availability(
    doctor_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    return DoctorController.get_availability(db, doctor_id, start_date, end_date)

@doctor_router.put("/doctors/profile")
def update_doctor_profile(
    data: DoctorProfileUpdate,
    current_user: User = Depends(role_required("doctor")),
    db: Session = Depends(get_db)
):
    return DoctorController.update_profile(db, current_user, data)

@doctor_router.patch("/doctors/availability")
def update_doctor_availability(
    data: DoctorAvailabilityUpdate,
    current_user: User = Depends(role_required("doctor")),
    db: Session = Depends(get_db)
):
    return DoctorController.update_availability(db, current_user, data)
