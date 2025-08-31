from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskCreate, TaskUpdate

def list_my_tasks(db: Session, owner: User) -> list[Task]:
    return db.query(Task).filter(Task.owner_id == owner.id).order_by(Task.id.desc()).all()

def create_task(db: Session, owner: User, data: TaskCreate) -> Task:
    t = Task(title=data.title, description=data.description, status=data.status, owner_id=owner.id)
    db.add(t); db.commit(); db.refresh(t)
    return t

def get_my_task(db: Session, owner: User, task_id: int) -> Task:
    t = db.query(Task).filter(Task.id == task_id, Task.owner_id == owner.id).first()
    if not t:
        raise HTTPException(404, "Task not found")
    return t

def update_task(db: Session, owner: User, task_id: int, patch: TaskUpdate) -> Task:
    t = get_my_task(db, owner, task_id)
    data = patch.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(t, k, v)
    db.commit(); db.refresh(t)
    return t

def delete_task(db: Session, owner: User, task_id: int) -> None:
    t = get_my_task(db, owner, task_id)
    db.delete(t); db.commit()
