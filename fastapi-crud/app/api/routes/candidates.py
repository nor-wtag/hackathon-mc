from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import DB, CurrentUser
from app.core.config import settings
from app.models.candidate import Candidate
from app.schemas.candidate import CandidateCreate, CandidateOut
from app.services.parsing import parse_resume

router = APIRouter(prefix="/candidates", tags=["candidates"])

@router.post("", response_model=CandidateOut)
async def create_candidate(
    name: str = Form(...),
    email: str = Form(...),
    github_handle: str | None = Form(None),
    resume: UploadFile = File(...),
    db: Session = DB(),
    user=CurrentUser(),
):
    size = getattr(resume, "size", None)
    if size and size > settings.MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(413, "File too large")
    content = await resume.read()
    text, skills, years = parse_resume(content)
    cand = Candidate(user_id=user.id, name=name, email=email, github_handle=github_handle,
                     resume_text=text, skills=skills, years_exp=years)
    db.add(cand); db.commit(); db.refresh(cand)
    return cand

@router.get("", response_model=list[CandidateOut])
def my_candidates(db: Session = DB(), user=CurrentUser()):
    return db.query(Candidate)\
  .filter(Candidate.user_id == user.id)\
  .order_by(Candidate.candidate_id.desc()).all()