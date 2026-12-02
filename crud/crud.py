import os
from datetime import datetime, timedelta
from typing import Optional
from bson import ObjectId
from bson.errors import InvalidId
from dotenv import load_dotenv
from fastapi.security import OAuth2PasswordRequestForm
from passlib.context import CryptContext
from pymongo import ReturnDocument
import requests

from auth.auth import create_access_token
from config.database import task_collection, user_collection, upvote_collection
from crud.comment import serialize_comment
from models.task import PostCreate, Token

load_dotenv()

ACCESS_TOKEN_EXPIRE_MINUTES = 30
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Reuse HTTP connections across Groq API calls
_http_session = requests.Session()
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"


def _parse_object_id(value: str):
    try:
        return ObjectId(value)
    except InvalidId:
        return None


def serialize_task(task: dict) -> dict:
    return {
        "id": str(task["_id"]),
        "question": {
            "text": task.get("text"),
            "image_url": task.get("image_url"),
            "video_url": task.get("video_url"),
        },
        "owner": task.get("owner", "unknown"),
        "ai_answer": task.get("ai_answer"),
        "comments": [serialize_comment(c) for c in task.get("comments", [])],
        "upvotes": task.get("upvotes", 0),
        "created_at": task.get("created_at") or datetime.now().isoformat(),
    }


def get_all_ownertask(owner: str):
    cursor = task_collection.find({"owner": owner}).sort("created_at", -1)
    return [serialize_task(task) for task in cursor]


def get_all_task(search: Optional[str] = None, skip: int = 0, limit: int = 10):
    query = {"$text": {"$search": search}} if search else {}
    cursor = task_collection.find(query).sort("created_at", -1).skip(skip).limit(limit)
    return [serialize_task(task) for task in cursor]


def get_task(task_id: str):
    oid = _parse_object_id(task_id)
    if not oid:
        return None
    task = task_collection.find_one({"_id": oid})
    return serialize_task(task) if task else None


def get_user_task(user_name: str):
    cursor = task_collection.find({"owner": user_name}).sort("created_at", -1)
    return [serialize_task(task) for task in cursor]


def mock_ai_answer(content: str):
    if not content:
        return "Mock AI could not generate an answer."
    return f"Mock AI Answer: Fake response for — '{content[:50]}'"


def create_task(question_data: dict):
    result = task_collection.insert_one(question_data)
    question_data["_id"] = result.inserted_id
    return serialize_task(question_data)


def update_upvote(task_id: str, user_id: str):
    oid = _parse_object_id(task_id)
    if not oid:
        return None

    # Atomic check-and-delete avoids race conditions and saves a round-trip
    removed = upvote_collection.find_one_and_delete(
        {"task_id": task_id, "user_id": user_id},
        projection={"_id": 1},
    )

    if removed:
        delta = -1
    else:
        upvote_collection.insert_one({"task_id": task_id, "user_id": user_id})
        delta = 1

    updated = task_collection.find_one_and_update(
        {"_id": oid},
        {"$inc": {"upvotes": delta}},
        return_document=ReturnDocument.AFTER,
    )
    return serialize_task(updated) if updated else None


def update_task(task_id: str, task: PostCreate):
    oid = _parse_object_id(task_id)
    if not oid:
        return None
    updated = task_collection.find_one_and_update(
        {"_id": oid},
        {"$set": task.dict()},
        return_document=ReturnDocument.AFTER,
    )
    return serialize_task(updated) if updated else None


def delete_task(task_id: str, username: str):
    oid = _parse_object_id(task_id)
    if not oid:
        return None

    task = task_collection.find_one({"_id": oid}, {"owner": 1})
    if not task:
        return None

    if task.get("owner") != username:
        return -1

    upvote_collection.delete_many({"task_id": task_id})
    result = task_collection.delete_one({"_id": oid})
    return result.deleted_count


def hash_password(password: str):
    return pwd_context.hash(password[:72])


def user_serializer(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user.get("name"),
        "email": user.get("email"),
        "followers": user.get("followers", []),
        "following": user.get("following", []),
    }


def search_users_by_query(query: str, skip: int = 0, limit: int = 10):
    results = (
        user_collection.find(
            {"name": {"$regex": query, "$options": "i"}},
            {"password": 0},
        )
        .skip(skip)
        .limit(limit)
    )
    return [user_serializer(user) for user in results]


def get_my_user(user_name: str):
    user = user_collection.find_one({"name": user_name}, {"password": 0})
    return user_serializer(user) if user else None


def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)


def get_user(new_user: OAuth2PasswordRequestForm):
    # Project only fields needed for authentication
    user = user_collection.find_one(
        {"name": new_user.username},
        {"name": 1, "password": 1},
    )
    if not user or not verify_password(new_user.password, user["password"]):
        return None

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": new_user.username},
        expires_delta=access_token_expires,
    )

    return Token(access_token=access_token, token_type="bearer")


def create_user(new_user: dict):
    new_user["password"] = hash_password(new_user["password"])
    result = user_collection.insert_one(new_user)
    new_user["_id"] = result.inserted_id
    return user_serializer(new_user)


def ai_answer(content: str):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return "System configuration error: Missing API Key."

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": [
            {
                "role": "system",
                "content": "You are a helpful assistant. Summarize the user's text in 2-3 lines.",
            },
            {
                "role": "user",
                "content": content,
            },
        ],
        "temperature": 0.5,
        "max_tokens": 150,
    }

    try:
        res = _http_session.post(
            GROQ_API_URL, headers=headers, json=payload, timeout=10
        )
        res.raise_for_status()
        result = res.json()
        return result["choices"][0]["message"]["content"].strip()
    except Exception as e:
        print("AI FATAL ERROR:", e)
        return f"Mock fallback: {content[:50]}"
