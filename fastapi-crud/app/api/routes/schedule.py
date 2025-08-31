from fastapi import APIRouter
from pydantic import BaseModel, EmailStr
from typing import List

router = APIRouter(prefix="/schedule", tags=["schedule"])

class ProposeIn(BaseModel):
    participants: List[EmailStr]
    duration_min: int = 30
    timezone: str = "Asia/Dhaka"

@router.post("/propose")
def propose_slots(body: ProposeIn):
    return {
        "slots": [
            "2025-09-01T10:00:00+06:00",
            "2025-09-01T14:00:00+06:00",
            "2025-09-02T11:30:00+06:00",
        ]
    }
