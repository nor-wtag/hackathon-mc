# app/main.py
from dotenv import load_dotenv
load_dotenv()

from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.base import Base, engine, wait_for_db, get_db
from app.core.security import hash_password
from app.models.user import User, RoleEnum

# ── Import all models so SQLAlchemy sees every table before create_all
import app.models.user            # users
import app.models.job             # jobs
import app.models.candidate       # candidates
import app.models.screening       # screenings + candidate_job_scores

# ── Import the actual Router objects directly (avoids "module has no attribute router")
from app.api.routes.auth import router as auth_router
from app.api.routes.users import router as users_router
# If you don't have 'tasks', comment the next line out
from app.api.routes.tasks import router as tasks_router
from app.api.routes.jobs import router as jobs_router
from app.api.routes.candidates import router as candidates_router
from app.api.routes.ranking import router as ranking_router
from app.api.routes.screenings import router as screenings_router
from app.api.routes.audit import router as audit_router
from app.api.routes.schedule import router as schedule_router

# ── One-time startup init (safe with reload)
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Wait for DB to come up (Docker race-proof)
    wait_for_db()
    # Create tables once per process (all models already imported above)
    Base.metadata.create_all(bind=engine)
    yield   # shutdown hook not needed now

app = FastAPI(lifespan=lifespan)

# CORS (open more in dev if you want: allow_origins=["*"])
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Mount routes
app.include_router(auth_router)
app.include_router(users_router)
# Comment this out if you don't have the tasks module
app.include_router(tasks_router)
app.include_router(jobs_router)
app.include_router(candidates_router)
app.include_router(ranking_router)
app.include_router(screenings_router)
app.include_router(audit_router)
app.include_router(schedule_router)

# ── Dev-only: seed demo users
@app.post("/seed-demo")
def seed_demo(db: Session = Depends(get_db)):
    if not db.query(User).filter(User.username == "admin").first():
        db.add(User(
            username="admin",
            email="admin@example.com",
            role=RoleEnum.ADMIN,
            hashed_password=hash_password("admin123"),
        ))
    if not db.query(User).filter(User.username == "demo2").first():
        db.add(User(
            username="demo2",
            email="demo2@example.com",
            role=RoleEnum.USER,
            hashed_password=hash_password("demo123"),
        ))
    db.commit()
    return {"ok": True}
