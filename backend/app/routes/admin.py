from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from backend.app.utils.db import get_db
from backend.app.utils.validators import SpecialisationCreate
from backend.app.controllers.admin_ctrl import AdminController
from backend.app.middleware.rbac import role_required
from backend.app.models.user import User
from typing import Optional

admin_router = APIRouter(tags=["Admin Panel"])

# Apply role_required("admin") to all routers collectively by injecting it as a dependency
@admin_router.get("/admin/users")
def get_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    role: Optional[str] = Query(None),
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.list_users(db, page, per_page, role)

@admin_router.delete("/admin/users/{user_id}")
def deactivate_user(
    user_id: str,
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.deactivate_user(db, user_id)

@admin_router.get("/admin/doctors")
def get_doctors(
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.list_doctors(db)

@admin_router.patch("/admin/doctors/{doctor_id}/approve")
def approve_doctor(
    doctor_id: str,
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.approve_doctor(db, doctor_id)

@admin_router.patch("/admin/doctors/{doctor_id}/suspend")
def suspend_doctor(
    doctor_id: str,
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.suspend_doctor(db, doctor_id)

@admin_router.get("/admin/appointments")
def get_appointments(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.list_appointments(db, page, per_page, status)

@admin_router.get("/admin/stats")
def get_stats(
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.get_stats(db)

@admin_router.post("/admin/specialisations")
def create_specialisation(
    data: SpecialisationCreate,
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.create_specialisation(db, data)

@admin_router.delete("/admin/specialisations/{spec_id}")
def delete_specialisation(
    spec_id: str,
    current_user: User = Depends(role_required("admin")),
    db: Session = Depends(get_db)
):
    return AdminController.delete_specialisation(db, spec_id)
