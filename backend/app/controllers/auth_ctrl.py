from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from backend.app.models.user import User, DoctorProfile
from backend.app.utils.validators import UserRegister, UserLogin, VerifyOTP, ResendOTP
from backend.app.utils.security import hash_password, verify_password
from backend.app.middleware.jwt_middleware import create_access_token, create_refresh_token, decode_token
from backend.app.utils.otp import cache_manager, generate_otp_code
from backend.app.utils.response import success_response, error_response

class AuthController:
    @staticmethod
    def register(db: Session, data: UserRegister):
        # 1. Check duplicate email
        email_lower = data.email.lower().strip()
        existing = db.query(User).filter(User.email == email_lower).first()
        if existing:
            raise HTTPException(status_code=409, detail="Email is already registered")

        # 2. Hash password and create User
        pwd_hash = hash_password(data.password)
        new_user = User(
            name=data.name,
            email=email_lower,
            password_hash=pwd_hash,
            phone=data.phone,
            role=data.role
        )
        db.add(new_user)
        db.flush() # get user ID

        # 3. Create DoctorProfile if role is doctor
        if data.role == "doctor":
            if not data.qualification or data.consultation_fee is None:
                raise HTTPException(
                    status_code=400, 
                    detail="Qualification and consultation fee are required for doctor registration"
                )
            
            doc_profile = DoctorProfile(
                user_id=new_user.id,
                specialisation_id=data.specialisation_id,
                qualification=data.qualification,
                experience_years=data.experience_years or 0,
                consultation_fee=data.consultation_fee,
                availability={"days": [], "slots": []},
                is_approved=False
            )
            db.add(doc_profile)
        
        db.commit()

        # 4. Generate OTP
        otp_code = generate_otp_code()
        # Save OTP with email or phone as the lookup key
        otp_key = data.phone if data.phone else data.email
        cache_manager.set_otp(otp_key, otp_code, ttl=300)
        
        # Log to standard output so developers/examiners can see and bypass OTP during tests
        print(f"\n=======================================================")
        print(f"[OTP GENERATED] Key: {otp_key} | Code: {otp_code}")
        print(f"=======================================================\n")

        return success_response(
            data={"user_id": new_user.id, "otp_required": True, "otp_target": otp_key},
            message="Registration successful. Verification OTP sent.",
            status_code=201
        )

    @staticmethod
    def login(db: Session, data: UserLogin):
        email_lower = data.email.lower().strip()
        user = db.query(User).filter(User.email == email_lower, User.is_active == True).first()
        if not user or not verify_password(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        access_token = create_access_token(user.id, user.email, user.role)
        refresh_token = create_refresh_token(user.id, user.email, user.role)

        user_data = {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "role": user.role
        }
        if user.role == "doctor" and user.doctor_profile:
            user_data["is_approved"] = user.doctor_profile.is_approved
            user_data["specialisation_id"] = user.doctor_profile.specialisation_id

        return success_response(
            data={
                "access_token": access_token,
                "refresh_token": refresh_token,
                "user": user_data
            },
            message="Login successful"
        )

    @staticmethod
    def logout(token: str):
        # We decode token to find JTI and blacklist it
        try:
            payload = decode_token(token)
            jti = payload.get("jti")
            exp = payload.get("exp")
            if jti and exp:
                ttl = int(exp - datetime.utcnow().timestamp())
                if ttl > 0:
                    cache_manager.blacklist_token(jti, ttl)
        except Exception:
            pass # token might already be expired or invalid, which is fine
        
        return success_response(message="Logout successful")

    @staticmethod
    def refresh(db: Session, refresh_token: str):
        try:
            payload = decode_token(refresh_token)
            user_id = payload.get("sub")
            
            user = db.query(User).filter(User.id == user_id, User.is_active == True).first()
            if not user:
                raise HTTPException(status_code=401, detail="User not found")
                
            new_access = create_access_token(user.id, user.email, user.role)
            new_refresh = create_refresh_token(user.id, user.email, user.role)
            
            return success_response(
                data={
                    "access_token": new_access,
                    "refresh_token": new_refresh
                },
                message="Token refreshed successfully"
            )
        except Exception as e:
            raise HTTPException(status_code=401, detail=f"Refresh failed: {str(e)}")

    @staticmethod
    def verify_otp(data: VerifyOTP):
        stored_otp = cache_manager.get_otp(data.key)
        if not stored_otp or stored_otp != data.code:
            raise HTTPException(status_code=400, detail="Invalid or expired verification OTP")
            
        cache_manager.delete_otp(data.key)
        return success_response(message="Verification successful")

    @staticmethod
    def resend_otp(data: ResendOTP):
        otp_code = generate_otp_code()
        cache_manager.set_otp(data.key, otp_code, ttl=300)
        
        print(f"\n=======================================================")
        print(f"[OTP RESENT] Key: {data.key} | Code: {otp_code}")
        print(f"=======================================================\n")
        
        return success_response(message="OTP resent successfully")
