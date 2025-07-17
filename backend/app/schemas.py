from pydantic import BaseModel
from datetime import datetime

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class UserRead(UserBase):
    id: int
    class Config:
        orm_mode = True

class ApplauseBase(BaseModel):
    message: str
    receiver_id: int

class ApplauseCreate(ApplauseBase):
    pass

class ApplauseRead(BaseModel):
    id: int
    giver_id: int
    receiver_id: int
    message: str
    created_at: datetime
    class Config:
        orm_mode = True 