from pydantic import BaseModel, EmailStr
from typing import List, Dict, Any

class ScreeningStart(BaseModel):
    job_id: int
    candidate_id: int

class ScreeningAnswerIn(BaseModel):
    session_id: str
    question_id: str
    text: str

class ScreeningSummary(BaseModel):
    session_id: str
    final_score: float
    transcript: str
    answers: List[Dict[str, Any]]
