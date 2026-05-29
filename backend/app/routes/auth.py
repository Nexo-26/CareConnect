from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session
from backend.app.utils.db import get_db
from backend.app.utils.validators import UserRegister, UserLogin, VerifyOTP, ResendOTP, TokenRefresh
from backend.app.controllers.auth_ctrl import AuthController
from backend.app.middleware.jwt_middleware import get_current_user
from backend.app.models.user import User
from backend.app.utils.response import success_response

auth_router = APIRouter(tags=["Authentication"])

@auth_router.post("/auth/register")
def register(data: UserRegister, db: Session = Depends(get_db)):
    return AuthController.register(db, data)

@auth_router.post("/auth/login")
def login(data: UserLogin, db: Session = Depends(get_db)):
    return AuthController.login(db, data)

@auth_router.post("/auth/logout")
def logout(authorization: str = Header(...)):
    # Strip bearer prefix if it is included
    token = authorization.split(" ")[1] if " " in authorization else authorization
    return AuthController.logout(token)

@auth_router.post("/auth/refresh")
def refresh(data: TokenRefresh, db: Session = Depends(get_db)):
    return AuthController.refresh(db, data.refresh_token)

@auth_router.post("/auth/verify-otp")
def verify_otp(data: VerifyOTP):
    return AuthController.verify_otp(data)

@auth_router.post("/auth/resend-otp")
def resend_otp(data: ResendOTP):
    return AuthController.resend_otp(data)

@auth_router.get("/auth/me")
def get_me(current_user: User = Depends(get_current_user)):
    user_data = {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "phone": current_user.phone,
        "role": current_user.role
    }
    if current_user.role == "doctor" and current_user.doctor_profile:
        user_data["is_approved"] = current_user.doctor_profile.is_approved
        user_data["specialisation_id"] = current_user.doctor_profile.specialisation_id
        user_data["qualification"] = current_user.doctor_profile.qualification
        user_data["experience_years"] = current_user.doctor_profile.experience_years
        user_data["consultation_fee"] = float(current_user.doctor_profile.consultation_fee)
        user_data["bio"] = current_user.doctor_profile.bio
        user_data["availability"] = current_user.doctor_profile.availability
        
    return success_response(data=user_data, message="Current user profile retrieved")
