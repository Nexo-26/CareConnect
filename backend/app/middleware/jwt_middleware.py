import jwt
import uuid
from datetime import datetime, timedelta
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from backend.app.config.config import settings
from backend.app.utils.db import get_db
from backend.app.models.user import User
from backend.app.utils.otp import cache_manager

security = HTTPBearer()

def create_access_token(user_id: str, email: str, role: str) -> str:
    """Generates a short-lived access JWT token."""
    expire = datetime.utcnow() + timedelta(seconds=settings.JWT_ACCESS_EXPIRES)
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "iat": datetime.utcnow(),
        "exp": expire,
        "jti": str(uuid.uuid4())
    }
    encoded_jwt = jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm="HS256")
    return encoded_jwt

def create_refresh_token(user_id: str, email: str, role: str) -> str:
    """Generates a long-lived refresh JWT token."""
    expire = datetime.utcnow() + timedelta(seconds=settings.JWT_REFRESH_EXPIRES)
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "iat": datetime.utcnow(),
        "exp": expire,
        "jti": str(uuid.uuid4())
    }
    encoded_jwt = jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm="HS256")
    return encoded_jwt

def decode_token(token: str) -> dict:
    """Decodes a JWT token and raises exception if invalid or expired."""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired"
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token"
        )

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Dependency to retrieve the currently logged in user based on the Bearer token."""
    token = credentials.credentials
    payload = decode_token(token)
    
    jti = payload.get("jti")
    if jti and cache_manager.is_token_blacklisted(jti):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is blacklisted"
        )
        
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing user identity"
        )
        
    user = db.query(User).filter(User.id == user_id, User.is_active == True).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or deactivated"
        )
        
    return user
