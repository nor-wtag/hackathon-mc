from fastapi import APIRouter
from sqlalchemy.orm import Session
from app.api.deps import DB, CurrentUser
from app.schemas import TaskOut, TaskCreate, TaskUpdate
from app.services.task_service import list_my_tasks, create_task, update_task, delete_task

router = APIRouter(prefix="/tasks", tags=["tasks"])

@router.get("/", response_model=list[TaskOut])
def my_tasks(db: Session = DB(), user = CurrentUser()):
    return list_my_tasks(db, user)

@router.post("/", response_model=TaskOut)
def create_my_task(data: TaskCreate, db: Session = DB(), user = CurrentUser()):
    return create_task(db, user, data)

@router.patch("/{task_id}", response_model=TaskOut)
def update_my_task(task_id: int, patch: TaskUpdate, db: Session = DB(), user = CurrentUser()):
    return update_task(db, user, task_id, patch)

@router.delete("/{task_id}", status_code=204)
def delete_my_task(task_id: int, db: Session = DB(), user = CurrentUser()):
    delete_task(db, user, task_id)
    return None
