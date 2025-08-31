from fastapi import APIRouter
from app.api.deps import Admin
from app.schemas.audit import JDPayload
from app.services.bias_audit import audit_jd

router = APIRouter(prefix="/audit", tags=["audit"])

@router.post("/jd")
def audit(payload: JDPayload, admin=Admin()):
    return audit_jd(payload.jd_text)
