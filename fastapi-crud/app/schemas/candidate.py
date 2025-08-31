from pydantic import BaseModel, EmailStr
from typing import Optional, Any, Dict, List

class CandidateCreate(BaseModel):
    name: str
    email: EmailStr
    github_handle: Optional[str] = None

class CandidateOut(BaseModel):
    candidate_id: int
    name: str
    email: EmailStr
    years_exp: int
    github_handle: Optional[str] = None
    skills: Optional[List[Dict[str, Any]]] = None

    class Config:
        from_attributes = True
