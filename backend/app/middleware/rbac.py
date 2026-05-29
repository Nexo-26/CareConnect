from fastapi import Depends, HTTPException, status
from backend.app.middleware.jwt_middleware import get_current_user
from backend.app.models.user import User
from typing import List

class RoleRequired:
    """FastAPI Dependency for Role-Based Access Control (RBAC)."""
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access forbidden: requires one of the roles: {', '.join(self.allowed_roles)}"
            )
        return current_user

def role_required(*roles: str):
    """Enforces specific roles on endpoints."""
    return RoleRequired(list(roles))
