from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, Literal
from app.models.user import RoleEnum

class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: RoleEnum = RoleEnum.USER

    @field_validator("username")
    @classmethod
    def username_not_blank(cls, v: str):
        v = v.strip()
        if not v:
            raise ValueError("Username cannot be empty")
        return v

class UserCreate(UserBase):
    password: str

    @field_validator("password")
    @classmethod
    def password_min_len(cls, v: str):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    role: Optional[RoleEnum] = None

class UserOut(BaseModel):
    id: int
    username: str
    email: EmailStr
    role: RoleEnum
