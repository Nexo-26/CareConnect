from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status
from backend.app.models.user import User, DoctorProfile
from backend.app.models.specialisation import Specialisation
from backend.app.models.appointment import Appointment
from backend.app.utils.validators import SpecialisationCreate
from backend.app.utils.response import success_response, error_response
from backend.app.utils.otp import cache_manager
from datetime import date, datetime

class AdminController:
    @staticmethod
    def list_users(db: Session, page: int, per_page: int, role: str = None):
        query = db.query(User)
        if role:
            query = query.filter(User.role == role)
            
        total = query.count()
        offset = (page - 1) * per_page
        users = query.offset(offset).limit(per_page).all()
        
        results = []
        for u in users:
            results.append({
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "phone": u.phone,
                "role": u.role,
                "is_active": u.is_active,
                "created_at": u.created_at.strftime("%Y-%m-%d")
            })
            
        meta = {"page": page, "per_page": per_page, "total": total}
        return success_response(data=results, meta=meta, message="Users list retrieved")

    @staticmethod
    def deactivate_user(db: Session, user_id: str):
        u = db.query(User).filter(User.id == user_id).first()
        if not u:
            raise HTTPException(status_code=404, detail="User not found")
            
        u.is_active = False
        db.commit()
        
        # Invalidate lists cache since user is soft-deleted
        try:
            cache_manager.delete_cache("doctors_list*")
        except Exception:
            pass
            
        return success_response(message="User deactivated successfully")

    @staticmethod
    def list_doctors(db: Session):
        docs = db.query(DoctorProfile).all()
        results = []
        for d in docs:
            results.append({
                "id": d.id,
                "name": d.user.name,
                "email": d.user.email,
                "specialisation": d.specialisation.name if d.specialisation else None,
                "qualification": d.qualification,
                "is_approved": d.is_approved,
                "is_active": d.user.is_active
            })
        return success_response(data=results, message="Doctors list retrieved")

    @staticmethod
    def approve_doctor(db: Session, doctor_id: str):
        dp = db.query(DoctorProfile).filter(DoctorProfile.id == doctor_id).first()
        if not dp:
            raise HTTPException(status_code=404, detail="Doctor profile not found")
            
        dp.is_approved = True
        db.commit()
        
        # Invalidate cache
        try:
            cache_manager.delete_cache("doctors_list*")
        except Exception:
            pass
            
        return success_response(message="Doctor approved successfully")

    @staticmethod
    def suspend_doctor(db: Session, doctor_id: str):
        dp = db.query(DoctorProfile).filter(DoctorProfile.id == doctor_id).first()
        if not dp:
            raise HTTPException(status_code=404, detail="Doctor profile not found")
            
        dp.is_approved = False
        db.commit()
        
        # Invalidate cache
        try:
            cache_manager.delete_cache("doctors_list*")
        except Exception:
            pass
            
        return success_response(message="Doctor suspended successfully")

    @staticmethod
    def list_appointments(db: Session, page: int, per_page: int, status_filter: str = None):
        query = db.query(Appointment)
        if status_filter:
            query = query.filter(Appointment.status == status_filter)
            
        total = query.count()
        offset = (page - 1) * per_page
        appts = query.order_by(Appointment.scheduled_at.desc()).offset(offset).limit(per_page).all()
        
        results = []
        for a in appts:
            results.append({
                "id": a.id,
                "patient_name": a.patient.name,
                "doctor_name": a.doctor.user.name,
                "scheduled_at": a.scheduled_at.strftime("%Y-%m-%dT%H:%M:%S"),
                "mode": a.mode,
                "status": a.status,
                "total_fee": float(a.total_fee)
            })
            
        meta = {"page": page, "per_page": per_page, "total": total}
        return success_response(data=results, meta=meta, message="System appointments retrieved")

    @staticmethod
    def get_stats(db: Session):
        total_users = db.query(User).count()
        total_doctors = db.query(DoctorProfile).count()
        pending_approvals = db.query(DoctorProfile).filter(DoctorProfile.is_approved == False).count()
        total_appointments = db.query(Appointment).count()
        
        # Appointments today (ignoring hours)
        today_start = datetime.combine(date.today(), datetime.min.time())
        today_end = datetime.combine(date.today(), datetime.max.time())
        appointments_today = db.query(Appointment).filter(
            Appointment.scheduled_at >= today_start,
            Appointment.scheduled_at <= today_end
        ).count()
        
        total_revenue = db.query(func.sum(Appointment.total_fee)).filter(
            Appointment.status == "completed"
        ).scalar() or 0.00
        
        avg_rating = db.query(func.avg(DoctorProfile.avg_rating)).scalar() or 0.00
        
        stats = {
            "total_users": total_users,
            "total_doctors": total_doctors,
            "pending_approvals": pending_approvals,
            "total_appointments": total_appointments,
            "appointments_today": appointments_today,
            "total_revenue": float(total_revenue),
            "avg_rating": round(float(avg_rating), 1)
        }
        return success_response(data=stats, message="Admin KPI metrics loaded")

    @staticmethod
    def create_specialisation(db: Session, data: SpecialisationCreate):
        existing = db.query(Specialisation).filter(Specialisation.name.ilike(data.name)).first()
        if existing:
            raise HTTPException(status_code=400, detail="Specialisation already exists")
            
        spec = Specialisation(
            name=data.name,
            icon=data.icon or "Stethoscope"
        )
        db.add(spec)
        db.commit()
        db.refresh(spec)
        return success_response(
            data={"id": spec.id, "name": spec.name, "icon": spec.icon},
            message="Specialisation created successfully",
            status_code=201
        )

    @staticmethod
    def delete_specialisation(db: Session, spec_id: str):
        spec = db.query(Specialisation).filter(Specialisation.id == spec_id).first()
        if not spec:
            raise HTTPException(status_code=404, detail="Specialisation not found")
            
        db.delete(spec)
        db.commit()
        
        try:
            cache_manager.delete_cache("doctors_list*")
        except Exception:
            pass
            
        return success_response(message="Specialisation deleted successfully")
