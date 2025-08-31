from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import DB, Admin
from app.schemas import UserOut, UserUpdate
from app.services.user_service import list_users, get_user, update_user

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/", response_model=list[UserOut])
def admin_list_users(db: Session = DB(), admin=Admin()):
    return list_users(db)

@router.get("/{user_id}", response_model=UserOut)
def admin_get_user(user_id: int, db: Session = DB(), admin=Admin()):
    u = get_user(db, user_id)
    if not u: raise HTTPException(404, "User not found")
    return u

@router.patch("/{user_id}", response_model=UserOut)
def admin_update_user(user_id: int, patch: UserUpdate, db: Session = DB(), admin=Admin()):
    u = get_user(db, user_id)
    if not u: raise HTTPException(404, "User not found")
    return update_user(db, u, patch)