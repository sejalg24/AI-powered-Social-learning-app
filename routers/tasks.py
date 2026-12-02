import asyncio
from datetime import datetime
from typing import Annotated, List, Optional

import cloudinary
import cloudinary.uploader
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from fastapi.encoders import jsonable_encoder

from auth.oauth import TokenData, get_current_user
from config.redis_client import cache_get, cache_invalidate_prefix, cache_set
from crud.comment import update_comment, update_reply
from crud.crud import (
    ai_answer,
    create_task,
    delete_task,
    get_all_ownertask,
    get_all_task,
    get_task,
    get_user_task,
    update_task,
    update_upvote,
)
from models.task import Comment, CommentCreate, QuestionBase, Reply, ReplyCreate, TaskResponse

load_dotenv()

router = APIRouter(prefix="/task", tags=["Tasks"])


@router.get("/user", response_model=List[TaskResponse])
def read_owner_tasks(current_user: Annotated[TokenData, Depends(get_current_user)]):
    return get_all_ownertask(current_user.name)


@router.get("/", response_model=List[TaskResponse])
def read_tasks(
    current_user: Annotated[TokenData, Depends(get_current_user)],
    search: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 10,
):
    cache_key = f"feed:{search or 'all'}:{skip}:{limit}"
    cached = cache_get(cache_key)
    if cached is not None:
        return cached

    tasks = get_all_task(search=search, skip=skip, limit=limit)
    safe_tasks = jsonable_encoder(tasks)
    cache_set(cache_key, safe_tasks, ttl_seconds=30)
    return safe_tasks


@router.get("/user/{user_name}", response_model=List[TaskResponse])
def read_user_tasks(
    user_name: str,
    current_user: Annotated[TokenData, Depends(get_current_user)],
):
    return get_user_task(user_name)


@router.get("/{task_id}", response_model=TaskResponse)
def read_task(
    task_id: str,
    current_user: Annotated[TokenData, Depends(get_current_user)],
):
    task = get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


def _upload_image(file_obj) -> str:
    result = cloudinary.uploader.upload(file_obj, folder="social-learning/images")
    return result["secure_url"]


def _upload_video(file_obj) -> str:
    result = cloudinary.uploader.upload(
        file_obj,
        resource_type="video",
        folder="social-learning/videos",
    )
    return result["secure_url"]


@router.post("/", response_model=TaskResponse)
async def create_tasks(
    current_user: Annotated[TokenData, Depends(get_current_user)],
    text: str = Form(...),
    image: UploadFile | None = File(None),
    video: UploadFile | None = File(None),
):
    # Run Cloudinary uploads and Groq AI generation concurrently off the event loop
    ai_future = asyncio.to_thread(ai_answer, text)
    image_future = asyncio.to_thread(_upload_image, image.file) if image else None
    video_future = asyncio.to_thread(_upload_video, video.file) if video else None

    results = await asyncio.gather(
        ai_future,
        image_future if image_future else asyncio.sleep(0, result=None),
        video_future if video_future else asyncio.sleep(0, result=None),
    )
    generated_ai_answer, image_url, video_url = results

    question_dict = {
        "text": text,
        "image_url": image_url,
        "video_url": video_url,
        "owner": current_user.name,
        "ai_answer": generated_ai_answer,
        "created_at": datetime.now().isoformat(),
        "upvotes": 0,
        "comments": [],
    }

    created = await asyncio.to_thread(create_task, question_dict)
    cache_invalidate_prefix("feed:")
    return created


@router.put("/{task_id}/upvote", response_model=TaskResponse)
def update_upvotes(
    task_id: str,
    current_user: Annotated[TokenData, Depends(get_current_user)],
):
    updated = update_upvote(task_id, current_user.name)
    if not updated:
        raise HTTPException(status_code=404, detail="task not found")
    cache_invalidate_prefix("feed:")
    return updated


@router.put("/{task_id}/comment", response_model=List[Comment])
def update_comments(
    task_id: str,
    comment: CommentCreate,
    current_user: Annotated[TokenData, Depends(get_current_user)],
):
    new_comment = {
        "_id": ObjectId(),
        "user_id": current_user.name,
        "content": comment.content,
        "created_at": datetime.utcnow().isoformat(),
        "replies": [],
    }
    updated = update_comment(task_id, new_comment)
    if not updated:
        raise HTTPException(status_code=404, detail="task not found")
    cache_invalidate_prefix("feed:")
    return updated


@router.put("/{task_id}/{comment_id}/reply", response_model=List[Reply])
def update_replies(
    task_id: str,
    comment_id: str,
    reply: ReplyCreate,
    current_user: Annotated[TokenData, Depends(get_current_user)],
):
    new_reply = {
        "user_id": current_user.name,
        "reply": reply.reply,
        "created_at": datetime.utcnow().isoformat(),
    }
    updated = update_reply(task_id, comment_id, new_reply)
    if updated is None:
        raise HTTPException(status_code=404, detail="task or comment not found")
    cache_invalidate_prefix("feed:")
    return updated


@router.put("/{task_id}", response_model=TaskResponse)
def update_tasks(task_id: str, question: QuestionBase):
    updated = update_task(task_id, question)
    if not updated:
        raise HTTPException(status_code=404, detail="Task not found")
    cache_invalidate_prefix("feed:")
    return updated


@router.delete("/{task_id}")
def delete_tasks(
    task_id: str,
    current_user: Annotated[TokenData, Depends(get_current_user)],
):
    deleted = delete_task(task_id, current_user.name)
    if deleted is None or deleted == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    if deleted == -1:
        raise HTTPException(status_code=403, detail="Not authorized to delete this task")

    cache_invalidate_prefix("feed:")
    return {"message": "Task deleted successfully"}
