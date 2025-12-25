from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class QuestionBase(BaseModel):
    text: Optional[str] = None
    image_url: Optional[str] = None
    video_url: Optional[str] = None


class PostCreate(BaseModel):
    question: QuestionBase

class CommentCreate(BaseModel):
    content: str


class ReplyCreate(BaseModel):
     reply: str
      
class Reply(BaseModel):
    user_id: str
    reply: str
    created_at: datetime

class Comment(BaseModel):
    id: Optional[str] = None
    user_id: str
    content: str
    created_at: datetime
    replies: Optional[List[Reply]] = [] 

class TaskResponse(PostCreate):
        id : str
        owner : str
        ai_answer: Optional[str]
        comments: List[Comment]
        upvotes: int = 0
        created_at: datetime

class User(BaseModel):
      name : str
      email : str
      password : str
     
class showUser(BaseModel):
      id: str
      name: str
      email : str
      followers: List[str] = []   
      following: List[str] = [] 
      
class FollowResponse(BaseModel):
    following: List[str]=[]
    followers: List[str]=[]
     
class Token(BaseModel):
      access_token : str
      token_type : str
      
class TokenData(BaseModel):
      name: str | None = None

class Config:
        orm_mode = True