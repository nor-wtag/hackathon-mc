from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.api.deps import DB, CurrentUser
from app.schemas import TokenOut, UserOut
from app.services.user_service import authenticate, create_user
from app.core.auth import create_access_token
from app.schemas.user import UserCreate

router = APIRouter(tags=["auth"])

class LoginIn(BaseModel):
    username: str
    password: str

@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = DB()):
    user = authenticate(db, body.username, body.password)
    token = create_access_token({"sub": user.username})
    return {"access_token": token, "token_type": "bearer"}

@router.get("/dashboard", response_model=UserOut)
def me(user = CurrentUser()):
    return user

@router.post("/register", response_model=UserOut)
def register(data: UserCreate, db: Session = DB()):
    user = create_user(db, data, force_role=None)  # role in payload allowed; remove if you want to force USER
    # If you want to ALWAYS force USER: create_user(db, data, force_role=RoleEnum.USER)
    return user