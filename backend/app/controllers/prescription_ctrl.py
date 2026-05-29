from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from fastapi.responses import StreamingResponse
from backend.app.models.user import User
from backend.app.models.appointment import Appointment
from backend.app.models.prescription import Prescription, PrescriptionItem
from backend.app.utils.validators import PrescriptionCreate
from backend.app.utils.response import success_response, error_response
from backend.app.utils.pdf import build_prescription_pdf

class PrescriptionController:
    @staticmethod
    def issue_prescription(db: Session, doctor_user: User, data: PrescriptionCreate):
        # 1. Fetch and verify appointment
        appt = db.query(Appointment).filter(Appointment.id == data.appointment_id).first()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        # 2. Check if the current user is the doctor assigned to the appointment
        dp = doctor_user.doctor_profile
        if not dp or appt.doctor_id != dp.id:
            raise HTTPException(
                status_code=403, 
                detail="You are not authorized to issue a prescription for this appointment"
            )

        # 3. Check duplicate prescription
        existing = db.query(Prescription).filter(Prescription.appointment_id == data.appointment_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="A prescription has already been issued for this appointment")

        # 4. Create prescription
        presc = Prescription(
            appointment_id=data.appointment_id,
            doctor_id=dp.id,
            patient_id=appt.patient_id,
            notes=data.notes,
            follow_up_date=data.follow_up_date
        )
        db.add(presc)
        db.flush() # get prescription ID

        # 5. Add medication items
        for item in data.items:
            med_item = PrescriptionItem(
                prescription_id=presc.id,
                medicine_name=item.medicine_name,
                dosage=item.dosage,
                frequency=item.frequency,
                duration=item.duration
            )
            db.add(med_item)

        # 6. Auto-complete appointment if not already completed
        if appt.status != "completed":
            appt.status = "completed"
            dp.total_consultations += 1

        db.commit()
        db.refresh(presc)

        return success_response(
            data={"prescription_id": presc.id, "appointment_id": presc.appointment_id},
            message="Prescription issued successfully. Appointment marked as completed.",
            status_code=201
        )

    @staticmethod
    def get_prescription_detail(db: Session, presc_id: str, current_user: User):
        presc = db.query(Prescription).filter(Prescription.id == presc_id).first()
        if not presc:
            raise HTTPException(status_code=404, detail="Prescription not found")

        # Authorize: patient or doctor of the prescription
        is_patient = current_user.role == "patient" and presc.patient_id == current_user.id
        is_doctor = current_user.role == "doctor" and presc.doctor_id == current_user.doctor_profile.id
        is_admin = current_user.role == "admin"
        
        if not (is_patient or is_doctor or is_admin):
            raise HTTPException(status_code=403, detail="Not authorized to view this prescription")

        items_data = []
        for item in presc.items:
            items_data.append({
                "id": item.id,
                "medicine_name": item.medicine_name,
                "dosage": item.dosage,
                "frequency": item.frequency,
                "duration": item.duration
            })

        detail = {
            "id": presc.id,
            "appointment_id": presc.appointment_id,
            "date": presc.created_at.strftime("%Y-%m-%d"),
            "doctor_name": presc.doctor_user.user.name,
            "doctor_specialisation": presc.doctor_user.specialisation.name if presc.doctor_user.specialisation else "General Practitioner",
            "patient_name": presc.patient_user.name,
            "notes": presc.notes,
            "follow_up_date": presc.follow_up_date.strftime("%Y-%m-%d") if presc.follow_up_date else None,
            "items": items_data
        }
        return success_response(data=detail, message="Prescription details retrieved")

    @staticmethod
    def get_patient_prescriptions(db: Session, patient_user: User):
        prescs = db.query(Prescription).filter(Prescription.patient_id == patient_user.id).order_by(Prescription.created_at.desc()).all()
        results = []
        for p in prescs:
            results.append({
                "id": p.id,
                "appointment_id": p.appointment_id,
                "date": p.created_at.strftime("%Y-%m-%d"),
                "doctor_name": p.doctor_user.user.name,
                "doctor_specialisation": p.doctor_user.specialisation.name if p.doctor_user.specialisation else "General Practitioner",
                "notes": p.notes,
                "items_count": len(p.items)
            })
        return success_response(data=results, message="My prescription history retrieved")

    @staticmethod
    def download_pdf(db: Session, presc_id: str, current_user: User):
        presc = db.query(Prescription).filter(Prescription.id == presc_id).first()
        if not presc:
            raise HTTPException(status_code=404, detail="Prescription not found")

        # Authorize
        is_patient = current_user.role == "patient" and presc.patient_id == current_user.id
        is_doctor = current_user.role == "doctor" and presc.doctor_id == current_user.doctor_profile.id
        is_admin = current_user.role == "admin"
        
        if not (is_patient or is_doctor or is_admin):
            raise HTTPException(status_code=403, detail="Unauthorized to download this prescription")

        # Build PDF stream
        pdf_buffer = build_prescription_pdf(presc)
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=prescription_{presc.id[:8]}.pdf"
            }
        )
