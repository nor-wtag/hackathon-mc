from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from app.db.base import Base

class Candidate(Base):
    __tablename__ = "candidates"
    candidate_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), nullable=False)
    github_handle = Column(String(100))
    years_exp = Column(Integer, default=0)
    resume_text = Column(Text)
    skills = Column(JSONB, default=list, nullable=False)