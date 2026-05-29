from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status
from backend.app.models.user import User, DoctorProfile
from backend.app.models.appointment import Appointment
from backend.app.models.review import Review
from backend.app.utils.validators import AppointmentCreate, ReviewCreate
from backend.app.utils.response import success_response, error_response
from datetime import datetime

class AppointmentController:
    @staticmethod
    def book_appointment(db: Session, patient_user: User, data: AppointmentCreate):
        # 1. Verify doctor exists and is approved
        doc = db.query(DoctorProfile).filter(DoctorProfile.id == data.doctor_id).first()
        if not doc or not doc.is_approved or not doc.user.is_active:
            raise HTTPException(status_code=404, detail="Doctor is not available for booking")

        # 2. Check if the slot is already booked
        existing = db.query(Appointment).filter(
            Appointment.doctor_id == data.doctor_id,
            Appointment.scheduled_at == data.scheduled_at,
            Appointment.status != "cancelled"
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="This time slot is already booked")

        # 3. Create appointment
        appt = Appointment(
            patient_id=patient_user.id,
            doctor_id=data.doctor_id,
            scheduled_at=data.scheduled_at,
            mode=data.mode,
            status="pending",
            symptoms=data.symptoms,
            total_fee=doc.consultation_fee
        )
        db.add(appt)
        db.commit()
        db.refresh(appt)

        # In a real environment, trigger Celery task to send confirmation emails/reminders.
        # Since this is local, we just print the background job simulation!
        print(f"[CELERY JOB SIMULATED] Triggered confirmation email task for Patient {patient_user.email} and Doctor {doc.user.email}")

        return success_response(
            data={
                "id": appt.id,
                "scheduled_at": appt.scheduled_at.strftime("%Y-%m-%dT%H:%M:%S"),
                "mode": appt.mode,
                "status": appt.status,
                "total_fee": float(appt.total_fee)
            },
            message="Appointment booked successfully. Status: Pending.",
            status_code=201
        )

    @staticmethod
    def get_patient_appointments(db: Session, patient_user: User):
        appts = db.query(Appointment).filter(Appointment.patient_id == patient_user.id).order_by(Appointment.scheduled_at.desc()).all()
        results = []
        for a in appts:
            results.append({
                "id": a.id,
                "doctor_id": a.doctor_id,
                "doctor_name": a.doctor.user.name,
                "doctor_specialisation": a.doctor.specialisation.name if a.doctor.specialisation else "General",
                "scheduled_at": a.scheduled_at.strftime("%Y-%m-%dT%H:%M:%S"),
                "mode": a.mode,
                "status": a.status,
                "symptoms": a.symptoms,
                "meeting_url": a.meeting_url,
                "total_fee": float(a.total_fee),
                "has_prescription": a.prescription is not None,
                "prescription_id": a.prescription.id if a.prescription else None,
                "reviewed": a.review is not None
            })
        return success_response(data=results, message="My appointments retrieved")

    @staticmethod
    def get_doctor_appointments(db: Session, doctor_user: User):
        dp = doctor_user.doctor_profile
        if not dp:
            raise HTTPException(status_code=400, detail="User is not registered as a doctor")

        appts = db.query(Appointment).filter(Appointment.doctor_id == dp.id).order_by(Appointment.scheduled_at.desc()).all()
        results = []
        for a in appts:
            results.append({
                "id": a.id,
                "patient_id": a.patient_id,
                "patient_name": a.patient.name,
                "patient_phone": a.patient.phone,
                "patient_email": a.patient.email,
                "scheduled_at": a.scheduled_at.strftime("%Y-%m-%dT%H:%M:%S"),
                "mode": a.mode,
                "status": a.status,
                "symptoms": a.symptoms,
                "meeting_url": a.meeting_url,
                "total_fee": float(a.total_fee),
                "has_prescription": a.prescription is not None,
                "prescription_id": a.prescription.id if a.prescription else None
            })
        return success_response(data=results, message="Incoming doctor appointments retrieved")

    @staticmethod
    def update_appointment_status(db: Session, appt_id: str, new_status: str, current_user: User):
        appt = db.query(Appointment).filter(Appointment.id == appt_id).first()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        # Authorization: Patients can cancel, Doctors can update flow
        is_doctor = current_user.role == "doctor" and appt.doctor_id == current_user.doctor_profile.id
        is_patient = current_user.role == "patient" and appt.patient_id == current_user.id
        
        if not (is_doctor or is_patient):
            raise HTTPException(status_code=403, detail="Not authorized to update this appointment")

        # State transition rules
        if new_status == "cancelled" and appt.status in ["completed"]:
            raise HTTPException(status_code=400, detail="Cannot cancel a completed appointment")
            
        appt.status = new_status

        # If completed, increment consultation count
        if new_status == "completed":
            dp = appt.doctor
            dp.total_consultations += 1

        db.commit()
        db.refresh(appt)

        return success_response(
            data={"id": appt.id, "status": appt.status},
            message=f"Appointment status updated to {new_status}"
        )

    @staticmethod
    def cancel_appointment(db: Session, appt_id: str, patient_user: User):
        appt = db.query(Appointment).filter(
            Appointment.id == appt_id, 
            Appointment.patient_id == patient_user.id
        ).first()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        if appt.status in ["completed", "in_progress"]:
            raise HTTPException(status_code=400, detail="Cannot cancel active or completed consultation")

        appt.status = "cancelled"
        db.commit()

        return success_response(message="Appointment cancelled successfully")

    @staticmethod
    def submit_review(db: Session, appt_id: str, patient_user: User, data: ReviewCreate):
        appt = db.query(Appointment).filter(
            Appointment.id == appt_id,
            Appointment.patient_id == patient_user.id
        ).first()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        if appt.status != "completed":
            raise HTTPException(status_code=400, detail="Reviews can only be submitted for completed appointments")

        # Check duplicate review
        existing = db.query(Review).filter(Review.appointment_id == appt_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="You have already reviewed this appointment")

        # Save review
        rev = Review(
            appointment_id=appt_id,
            patient_id=patient_user.id,
            doctor_id=appt.doctor_id,
            rating=data.rating,
            comment=data.comment
        )
        db.add(rev)
        db.flush()

        # Recalculate average doctor rating
        avg_rating = db.query(func.avg(Review.rating)).filter(Review.doctor_id == appt.doctor_id).scalar()
        dp = appt.doctor
        dp.avg_rating = round(float(avg_rating), 2) if avg_rating is not None else 0.00

        db.commit()

        return success_response(
            data={
                "id": rev.id,
                "rating": rev.rating,
                "comment": rev.comment,
                "new_doctor_rating": float(dp.avg_rating)
            },
            message="Review submitted successfully"
        )

    @staticmethod
    def get_or_create_meeting_room(db: Session, appt_id: str, current_user: User):
        appt = db.query(Appointment).filter(Appointment.id == appt_id).first()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        # Authorize
        is_doctor = current_user.role == "doctor" and appt.doctor_id == current_user.doctor_profile.id
        is_patient = current_user.role == "patient" and appt.patient_id == current_user.id
        if not (is_doctor or is_patient):
            raise HTTPException(status_code=403, detail="Unauthorized access to this consultation room")

        # Only video/audio mode has WebRTC rooms
        if appt.mode == "in_clinic":
            raise HTTPException(status_code=400, detail="No video meeting room is required for in-clinic consultations")

        # Create video room URL if not exists
        if not appt.meeting_url:
            # We provision a Daily.co room or simulation room
            # Let's generate a gorgeous, clickable simulated room page URL!
            # Since Vite runs on http://localhost:3000 (as per the .env), let's redirect to a beautiful client WebRTC page
            simulated_url = f"https://careconnect.daily.co/room-{appt.id[:8]}"
            appt.meeting_url = simulated_url
            db.commit()
            db.refresh(appt)

        return success_response(
            data={"meeting_url": appt.meeting_url, "appointment_id": appt.id},
            message="Video consultation meeting room active"
        )
