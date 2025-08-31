from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import DB, Admin
from app.models.job import JobPosting
from app.schemas.job import JobCreate, JobOut

router = APIRouter(prefix="/jobs", tags=["jobs"])

@router.post("", response_model=JobOut)
def create_job(payload: JobCreate, db: Session = DB(), admin=Admin()):
    job = JobPosting(title=payload.title, jd_text=payload.jd_text, required_skills=payload.required_skills)
    db.add(job); db.commit(); db.refresh(job)
    return job

@router.get("", response_model=list[JobOut])
def list_jobs(db: Session = DB(), admin=Admin()):
    return db.query(JobPosting).order_by(JobPosting.job_id.desc()).all()

@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = DB(), admin=Admin()):
    j = db.get(JobPosting, job_id)
    if not j: raise HTTPException(404, "Job not found")
    return j
