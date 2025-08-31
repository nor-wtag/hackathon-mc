from pydantic import BaseModel, field_validator
from typing import Optional, Literal

StatusLiteral = Literal["todo", "in_progress", "done"]

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: StatusLiteral = "todo"

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, v: str):
        v = v.strip()
        if not v:
            raise ValueError("Title cannot be empty")
        return v

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[StatusLiteral] = None

class TaskOut(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: StatusLiteral
    owner_id: int
