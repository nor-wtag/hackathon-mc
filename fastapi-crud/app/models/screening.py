from sqlalchemy import Column, Integer, String, Text, JSON, DateTime, Float, func, ForeignKey, UniqueConstraint
from sqlalchemy.ext.mutable import MutableList
from sqlalchemy.dialects.postgresql import JSONB
from app.db.base import Base

class CandidateJobScore(Base):
    __tablename__ = "candidate_job_scores"
    job_id = Column(Integer, primary_key=True)
    candidate_id = Column(Integer, primary_key=True)
    score = Column(Float, nullable=False)
    breakdown = Column(JSON, nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    __table_args__ = (UniqueConstraint("job_id", "candidate_id", name="uq_job_cand_score"),)

class ScreeningSession(Base):
    __tablename__ = "screenings"

    session_id = Column(String, primary_key=True)
    job_id = Column(Integer, ForeignKey("jobs.job_id"), nullable=False)
    candidate_id = Column(Integer, ForeignKey("candidates.candidate_id"), nullable=False)

    questions = Column(MutableList.as_mutable(JSONB), default=list, nullable=False)
    answers   = Column(MutableList.as_mutable(JSONB), default=list, nullable=False)

    status = Column(String, default="active", nullable=False)
    final_score = Column(Float, nullable=True)
    transcript = Column(Text, nullable=True)
