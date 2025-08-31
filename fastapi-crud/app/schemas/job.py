from pydantic import BaseModel
from typing import Optional, List

class JobCreate(BaseModel):
    title: str
    jd_text: str
    required_skills: Optional[List[str]] = None

class JobOut(BaseModel):
    job_id: int
    title: str
    jd_text: str
    required_skills: Optional[List[str]]

    class Config:
        from_attributes = True
