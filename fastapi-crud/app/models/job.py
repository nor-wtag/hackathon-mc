from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from app.db.base import Base

class JobPosting(Base):
    __tablename__ = "jobs"

    job_id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    jd_text = Column(Text, nullable=False)
    required_skills = Column(JSONB, default=list, nullable=False)
