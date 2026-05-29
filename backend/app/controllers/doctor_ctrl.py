from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, desc, asc, func
from fastapi import HTTPException, status
from backend.app.models.user import User, DoctorProfile
from backend.app.models.specialisation import Specialisation
from backend.app.models.review import Review
from backend.app.models.appointment import Appointment
from backend.app.utils.validators import DoctorProfileUpdate, DoctorAvailabilityUpdate
from backend.app.utils.response import success_response, error_response
from backend.app.utils.otp import cache_manager
import json
from datetime import datetime, date, timedelta

class DoctorController:
    @staticmethod
    def list_doctors(
        db: Session, 
        page: int, 
        per_page: int, 
        specialisation_id: str, 
        min_fee: float, 
        max_fee: float, 
        min_experience: int, 
        sort: str, 
        order: str, 
        q: str
    ):
        # 1. Caching key construction
        cache_key = f"doctors_list:{page}:{per_page}:{specialisation_id}:{min_fee}:{max_fee}:{min_experience}:{sort}:{order}:{q}"
        cached = cache_manager.get_cache(cache_key)
        if cached:
            try:
                data = json.loads(cached)
                return success_response(data=data.get("list"), meta=data.get("meta"), message="Doctors retrieved (cached)")
            except Exception:
                pass

        # 2. Build Query
        query = db.query(DoctorProfile).join(User).filter(User.is_active == True, DoctorProfile.is_approved == True)

        if specialisation_id:
            query = query.filter(DoctorProfile.specialisation_id == specialisation_id)
        if min_fee is not None:
            query = query.filter(DoctorProfile.consultation_fee >= min_fee)
        if max_fee is not None:
            query = query.filter(DoctorProfile.consultation_fee <= max_fee)
        if min_experience is not None:
            query = query.filter(DoctorProfile.experience_years >= min_experience)
        if q:
            search_filter = or_(
                User.name.ilike(f"%{q}%"),
                DoctorProfile.bio.ilike(f"%{q}%"),
                DoctorProfile.qualification.ilike(f"%{q}%")
            )
            query = query.filter(search_filter)

        # 3. Handle Sorting
        sort_col = DoctorProfile.avg_rating
        if sort == "fee":
            sort_col = DoctorProfile.consultation_fee
        elif sort == "experience":
            sort_col = DoctorProfile.experience_years

        if order == "desc":
            query = query.order_by(desc(sort_col))
        else:
            query = query.order_by(asc(sort_col))

        # 4. Paginate
        total = query.count()
        offset = (page - 1) * per_page
        profiles = query.offset(offset).limit(per_page).all()

        results = []
        for p in profiles:
            results.append({
                "id": p.id,
                "user_id": p.user_id,
                "name": p.user.name,
                "email": p.user.email,
                "phone": p.user.phone,
                "specialisation": {
                    "id": p.specialisation.id,
                    "name": p.specialisation.name,
                    "icon": p.specialisation.icon
                } if p.specialisation else None,
                "qualification": p.qualification,
                "experience_years": p.experience_years,
                "consultation_fee": float(p.consultation_fee),
                "bio": p.bio,
                "avg_rating": float(p.avg_rating),
                "total_consultations": p.total_consultations,
                "availability": p.availability
            })

        meta = {
            "page": page,
            "per_page": per_page,
            "total": total
        }

        # 5. Save to Cache (TTL 5 mins)
        try:
            cache_manager.set_cache(cache_key, json.dumps({"list": results, "meta": meta}), ttl=300)
        except Exception:
            pass

        return success_response(data=results, meta=meta, message="Doctors retrieved successfully")

    @staticmethod
    def get_doctor_detail(db: Session, doctor_profile_id: str):
        p = db.query(DoctorProfile).filter(DoctorProfile.id == doctor_profile_id).first()
        if not p or not p.user.is_active:
            raise HTTPException(status_code=404, detail="Doctor profile not found")

        # Fetch reviews
        reviews = db.query(Review).filter(Review.doctor_id == doctor_profile_id).all()
        reviews_data = []
        for r in reviews:
            reviews_data.append({
                "id": r.id,
                "patient_name": r.patient.name,
                "rating": r.rating,
                "comment": r.comment,
                "created_at": r.created_at.strftime("%Y-%m-%d")
            })

        doc_data = {
            "id": p.id,
            "user_id": p.user_id,
            "name": p.user.name,
            "email": p.user.email,
            "phone": p.user.phone,
            "specialisation": {
                "id": p.specialisation.id,
                "name": p.specialisation.name,
                "icon": p.specialisation.icon
            } if p.specialisation else None,
            "qualification": p.qualification,
            "experience_years": p.experience_years,
            "consultation_fee": float(p.consultation_fee),
            "bio": p.bio,
            "avg_rating": float(p.avg_rating),
            "total_consultations": p.total_consultations,
            "availability": p.availability,
            "reviews": reviews_data
        }
        return success_response(data=doc_data, message="Doctor profile details retrieved")

    @staticmethod
    def get_availability(db: Session, doctor_profile_id: str, start_date: str, end_date: str):
        """Calculates available consultation time slots by matching the doctor's weekly slots against actual bookings."""
        p = db.query(DoctorProfile).filter(DoctorProfile.id == doctor_profile_id).first()
        if not p:
            raise HTTPException(status_code=404, detail="Doctor profile not found")

        # Parse date range
        try:
            s_date = datetime.strptime(start_date, "%Y-%m-%d").date()
            e_date = datetime.strptime(end_date, "%Y-%m-%d").date()
        except ValueError:
            s_date = date.today()
            e_date = s_date + timedelta(days=7)

        # Get booked appointments in this range
        booked = db.query(Appointment).filter(
            Appointment.doctor_id == doctor_profile_id,
            Appointment.scheduled_at >= datetime.combine(s_date, datetime.min.time()),
            Appointment.scheduled_at <= datetime.combine(e_date, datetime.max.time()),
            Appointment.status != "cancelled"
        ).all()

        booked_slots = set(b.scheduled_at.strftime("%Y-%m-%d %H:%M") for b in booked)

        # Check doctor general availability
        # availability schema: {"days": ["Monday", "Wednesday"], "slots": ["09:00", "10:00", "11:00"]}
        general_sched = p.availability or {"days": [], "slots": []}
        avail_days = general_sched.get("days", [])
        avail_slots = general_sched.get("slots", [])

        calendar = []
        curr = s_date
        while curr <= e_date:
            day_name = curr.strftime("%A")
            day_slots = []
            if day_name in avail_days:
                for slot in avail_slots:
                    slot_dt_str = f"{curr.strftime('%Y-%m-%d')} {slot}"
                    is_available = slot_dt_str not in booked_slots
                    day_slots.append({
                        "time": slot,
                        "available": is_available
                    })
            
            calendar.append({
                "date": curr.strftime("%Y-%m-%d"),
                "day": day_name,
                "slots": day_slots
            })
            curr += timedelta(days=1)

        return success_response(data=calendar, message="Availability calendar loaded")

    @staticmethod
    def get_dashboard(db: Session, doctor_user: User):
        dp = doctor_user.doctor_profile
        if not dp:
            raise HTTPException(status_code=400, detail="User does not have a doctor profile")

        # Statistics
        total_revenue = db.query(func.sum(Appointment.total_fee)).filter(
            Appointment.doctor_id == dp.id,
            Appointment.status == "completed"
        ).scalar() or 0.0

        total_consultations = dp.total_consultations
        
        # Upcoming appointments
        upcoming = db.query(Appointment).filter(
            Appointment.doctor_id == dp.id,
            Appointment.status.in_(["pending", "confirmed"])
        ).order_by(Appointment.scheduled_at.asc()).limit(10).all()

        upcoming_list = []
        for appt in upcoming:
            upcoming_list.append({
                "id": appt.id,
                "patient_name": appt.patient.name,
                "patient_email": appt.patient.email,
                "scheduled_at": appt.scheduled_at.strftime("%Y-%m-%dT%H:%M:%S"),
                "mode": appt.mode,
                "status": appt.status,
                "symptoms": appt.symptoms,
                "meeting_url": appt.meeting_url
            })

        stats = {
            "total_earnings": float(total_revenue),
            "total_consultations": total_consultations,
            "avg_rating": float(dp.avg_rating),
            "is_approved": dp.is_approved,
            "upcoming": upcoming_list
        }
        return success_response(data=stats, message="Doctor dashboard statistics retrieved")

    @staticmethod
    def update_profile(db: Session, doctor_user: User, data: DoctorProfileUpdate):
        dp = doctor_user.doctor_profile
        if not dp:
            raise HTTPException(status_code=400, detail="User does not have a doctor profile")

        if data.qualification is not None:
            dp.qualification = data.qualification
        if data.experience_years is not None:
            dp.experience_years = data.experience_years
        if data.consultation_fee is not None:
            dp.consultation_fee = data.consultation_fee
        if data.bio is not None:
            dp.bio = data.bio

        db.commit()
        db.refresh(dp)
        
        # Invalidate lists cache
        try:
            cache_manager.delete_cache("doctors_list*")
        except Exception:
            pass

        return success_response(message="Doctor profile updated successfully")

    @staticmethod
    def update_availability(db: Session, doctor_user: User, data: DoctorAvailabilityUpdate):
        dp = doctor_user.doctor_profile
        if not dp:
            raise HTTPException(status_code=400, detail="User does not have a doctor profile")

        dp.availability = data.availability
        db.commit()
        db.refresh(dp)
        
        return success_response(message="Doctor scheduling availability updated successfully")
