from pydantic import BaseModel

class JDPayload(BaseModel):
    jd_text: str
