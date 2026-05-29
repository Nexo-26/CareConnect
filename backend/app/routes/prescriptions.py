from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.utils.db import get_db
from backend.app.utils.validators import PrescriptionCreate
from backend.app.controllers.prescription_ctrl import PrescriptionController
from backend.app.middleware.jwt_middleware import get_current_user
from backend.app.middleware.rbac import role_required
from backend.app.models.user import User

prescription_router = APIRouter(tags=["Prescriptions"])

@prescription_router.post("/prescriptions")
def issue_prescription(
    data: PrescriptionCreate,
    current_user: User = Depends(role_required("doctor")),
    db: Session = Depends(get_db)
):
    return PrescriptionController.issue_prescription(db, current_user, data)

@prescription_router.get("/prescriptions/my")
def get_my_prescriptions(
    current_user: User = Depends(role_required("patient")),
    db: Session = Depends(get_db)
):
    return PrescriptionController.get_patient_prescriptions(db, current_user)

@prescription_router.get("/prescriptions/{presc_id}")
def get_prescription_detail(
    presc_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return PrescriptionController.get_prescription_detail(db, presc_id, current_user)

@prescription_router.get("/prescriptions/{presc_id}/pdf")
def download_prescription_pdf(
    presc_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return PrescriptionController.download_pdf(db, presc_id, current_user)
