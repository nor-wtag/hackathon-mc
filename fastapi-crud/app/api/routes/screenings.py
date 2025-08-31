import uuid
from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import DB, Admin
from app.models.job import JobPosting
from app.models.candidate import Candidate
from app.models.screening import ScreeningSession
from app.schemas.screening import ScreeningStart, ScreeningAnswerIn, ScreeningSummary
from app.services.chatbot import generate_questions, score_answer

router = APIRouter(prefix="/screenings", tags=["screenings"])

@router.post("/start")
def start_screening(body: ScreeningStart, db: Session = DB(), admin=Admin()):
    job = db.get(JobPosting, body.job_id)
    cand = db.get(Candidate, body.candidate_id)
    if not job or not cand:
        raise HTTPException(404, "Job or candidate not found")

    qs = generate_questions(job.jd_text)
    for i, q in enumerate(qs, 1):
        q.setdefault("id", f"q{i}")

    sid = uuid.uuid4().hex
    sess = ScreeningSession(
        session_id=sid,
        job_id=job.job_id,
        candidate_id=cand.candidate_id,
        questions=qs,
        answers=[],
        status="active",
    )
    db.add(sess); db.commit()
    return {"session_id": sid, "questions": qs}

@router.post("/answer", response_model=ScreeningSummary)
def answer(body: ScreeningAnswerIn, db: Session = DB()):
    sess = db.get(ScreeningSession, body.session_id)
    if not sess or sess.status != "active":
        raise HTTPException(404, "Session not active")

    q = next((q for q in (sess.questions or []) if q.get("id") == body.question_id), None)
    if not q:
        raise HTTPException(400, "Question not found")

    sc = score_answer(q, body.text)
    sess.answers.append({"q": body.question_id, "a": body.text, "score": sc})

    # finalize when all answered
    if len(sess.answers) >= len(sess.questions):
        sess.status = "completed"
        denom = 3 * max(1, len(sess.questions))
        sess.final_score = sum(a["score"] for a in sess.answers) / denom
        sess.transcript = "\n".join([f"{a['q']}: {a['a']} [{a['score']}]" for a in sess.answers])

    db.add(sess); db.commit(); db.refresh(sess)
    return ScreeningSummary(
        session_id=sess.session_id,
        final_score=sess.final_score or 0.0,
        transcript=sess.transcript or "",
        answers=sess.answers or [],
    )
