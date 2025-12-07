from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class Task(BaseModel):
    title : str
    content : Optional[str] = None

class Comment(BaseModel):
    user_id: str
    content: str
    created_at: datetime

class TaskResponse(Task):
        id : str
        owner : str
        content: Optional[str]
        image_url: Optional[str]
        video_url: Optional[str]
        ai_answer: Optional[str]
        comments: List[Comment]
        upvotes: int
        created_at: datetime

class User(BaseModel):
      name : str
      email : str
      password : str

class showUser(BaseModel):
      name: str
      email : str
      
class Token(BaseModel):
      access_token : str
      token_type : str
      
class TokenData(BaseModel):
      name: str | None = None

class Config:
        orm_mode = True