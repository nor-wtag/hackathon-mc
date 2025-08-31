from fastapi import APIRouter, HTTPException, Query
from sqlalchemy.orm import Session
from app.api.deps import DB, Admin
from app.models.job import JobPosting
from app.models.candidate import Candidate
from app.models.screening import CandidateJobScore
from app.services.scoring import score_candidate
import traceback

router = APIRouter(prefix="/rank", tags=["ranking"])

@router.post("/{job_id}")
def rank_job(job_id: int, db: Session = DB(), admin=Admin(), limit: int = Query(100, le=500)):
    job = db.get(JobPosting, job_id)
    if not job:
        raise HTTPException(404, "Job not found")

    cands = db.query(Candidate).order_by(Candidate.candidate_id.desc()).limit(limit).all()
    results = []

    try:
        for c in cands:
            s, breakdown = score_candidate(c, job.jd_text, None)
            results.append({
                "candidate_id": c.candidate_id,
                "name": c.name,
                "email": c.email,
                "score": s,
                "breakdown": breakdown
            })
            db.merge(CandidateJobScore(job_id=job_id, candidate_id=c.candidate_id, score=s, breakdown=breakdown))
        db.commit()
    except Exception as e:
        print("RANK ERROR:", e)
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"ranking_failed: {e}")

    return sorted(results, key=lambda x: x["score"], reverse=True)
