from fastapi import APIRouter, HTTPException, Depends, Query
from bson import ObjectId
from fastapi import APIRouter, Form, File, UploadFile, Depends
from typing import Annotated, List
from models.task import QuestionBase, TaskResponse,CommentCreate, Comment, ReplyCreate, Reply
from crud.crud import *
from crud import *
from auth.oauth import get_current_user, TokenData
from typing import Optional
import shutil
import os
import redis;


redis_client = redis.Redis(
    host="localhost",
    port=6379,
    db=0,
    decode_responses=True
)

os.makedirs("uploads/images", exist_ok=True)
os.makedirs("uploads/videos", exist_ok=True)

router = APIRouter(prefix= "/task" ,tags= ["Tasks"])


@router.get("/user", response_model = List[TaskResponse])
def read_owner_tasks(current_user: Annotated[TokenData, Depends(get_current_user)]):
    return get_all_ownertask(current_user.name)

@router.get("/", response_model = List[TaskResponse])
def read_tasks(current_user: Annotated[TokenData, Depends(get_current_user)], search: Optional[str] = Query(None), skip: int = 0,limit: int = 10):
    return get_all_task(search=search, skip=skip, limit=limit)

@router.get("/user/{user_name}", response_model = List[TaskResponse])
def read_user_tasks(user_name:str, current_user: Annotated[TokenData, Depends(get_current_user)]):
    return get_user_task(user_name)

@router.get("/{task_id}", response_model = TaskResponse)
def read_task(task_id : str, current_user : Annotated[TokenData, Depends(get_current_user)]):
    task= get_task(task_id)
    if not task :
        raise HTTPException(status_code=404, detail = "Task not found")
    return task

from fastapi import APIRouter, Form, File, UploadFile, Depends
from typing import Optional
import shutil
from datetime import datetime

@router.post("/", response_model=TaskResponse)
async def create_tasks(
    current_user: Annotated[TokenData, Depends(get_current_user)],
    text: str = Form(...),
    image: UploadFile | None = File(None),
    video: UploadFile | None = File(None),
):
    image_url = None
    video_url = None

    if image:
        img_path = f"uploads/{image.filename}"
        with open(img_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        image_url = f"/uploads/{image.filename}"

    if video:
        vid_path = f"uploads/{video.filename}"
        with open(vid_path, "wb") as buffer:
            shutil.copyfileobj(video.file, buffer)
        video_url = f"/uploads/{video.filename}"

    question_dict = {
        "text": text,
        "image_url": image_url,
        "video_url": video_url,
        "owner": current_user.name,
        "ai_answer": ai_answer(text),
        "created_at": datetime.now().isoformat(),
        "upvotes": 0,
        "comments": []
    }
    return create_task(question_dict)


@router.put("/{task_id}/upvote")
def update_upvotes(task_id: str):
    updated = update_upvote(task_id)
    if not updated:
        raise HTTPException(status_code=404, detail = "task not found")
    return updated

@router.put("/{task_id}/comment", response_model = List[Comment] )
def update_comments(task_id:str, comment: CommentCreate,current_user: Annotated[TokenData, Depends(get_current_user)]):
    new_comment = {
        "_id" : ObjectId(),
        "user_id": current_user.name,   
        "content": comment.content,
        "created_at": datetime.utcnow().isoformat(),
        "replies": [],
    }
    updated = update_comment(task_id,new_comment)
    if not updated:
       raise HTTPException(status_code=404, detail = "task not found")
    return updated

@router.put("/{task_id}/{comment_id}/reply", response_model = List[Reply] )
def update_replies(task_id:str, comment_id:str, reply: ReplyCreate,current_user: Annotated[TokenData, Depends(get_current_user)]):
    new_reply = {
        "user_id": current_user.name,   
        "reply": reply.reply,
        "created_at": datetime.utcnow().isoformat(),
    }
    updated = update_reply(task_id,comment_id,new_reply)
    if not updated:
       raise HTTPException(status_code=404, detail = "task not found")
    return updated

@router.put("/{task_id}", response_model = TaskResponse)
def update_tasks(task_id : str, question: QuestionBase):
    updated = update_task(task_id, question)
    if not updated:
        raise HTTPException(status_code=404, detail = "Task not found")
    return updated

@router.delete("/{task_id}")
def delete_tasks(task_id : str):
    deleted_count = delete_task(task_id)
    if deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")

    return {"message": "Task deleted successfully"}
