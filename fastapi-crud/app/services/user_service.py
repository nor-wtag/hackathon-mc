from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.user import User, RoleEnum
from app.core.security import hash_password, verify_password
from app.schemas.user import UserCreate, UserUpdate

def create_user(db: Session, data: UserCreate, force_role: RoleEnum | None = None) -> User:
    if db.query(User).filter(User.username == data.username).first():
        raise HTTPException(400, "Username already taken")
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(400, "Email already registered")

    user = User(
        username=data.username,
        email=data.email,
        hashed_password=hash_password(data.password),
        role=force_role or data.role or RoleEnum.USER,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def authenticate(db: Session, username: str, password: str) -> User:
    user = db.query(User).filter(User.username == username).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(401, "Invalid username or password")
    return user

def list_users(db: Session) -> list[User]:
    return db.query(User).order_by(User.id.desc()).all()

def get_user(db: Session, user_id: int) -> User | None:
    return db.query(User).filter(User.id == user_id).first()

def update_user(db: Session, user: User, patch: UserUpdate) -> User:
    if patch.email:
        exists = db.query(User).filter(User.email == patch.email, User.id != user.id).first()
        if exists:
            raise HTTPException(400, "Email already registered")
        user.email = patch.email
    if patch.role:
        user.role = patch.role
    db.commit()
    db.refresh(user)
    return user
