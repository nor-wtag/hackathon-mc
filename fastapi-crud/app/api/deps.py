from sqlalchemy.orm import Session
from fastapi import Depends
from app.db.base import get_db
from app.core.auth import get_current_user, require_roles
from app.models.user import User, RoleEnum

def DB() -> Session:
    return Depends(get_db)

def CurrentUser() -> User:
    return Depends(get_current_user)

def Admin() -> User:
    return Depends(require_roles(RoleEnum.ADMIN))
