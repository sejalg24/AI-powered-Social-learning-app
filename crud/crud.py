from bson import ObjectId
from models.task import PostCreate, Token
from config.database import task_collection, user_collection,upvote_collection
from models.task import User
from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone
from auth.auth import *
from fastapi.security import OAuth2PasswordRequestForm
from crud.comment import *
from typing import Optional
from fastapi import HTTPException   

ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto") 

def serialize_task(task) -> dict:
    return {
        "id": str(task["_id"]),
        "question": {
            "text": task.get("text"),
            "image_url": task.get("image_url"),
            "video_url": task.get("video_url"),
        },
        "owner": task.get("owner", "unknown"),
        "ai_answer": task.get("ai_answer"),
          "comments": [
            serialize_comment(c) for c in task.get("comments", [])
        ],
        "upvotes": task.get("upvotes", 0),
        "created_at": task.get("created_at") or datetime.now().isoformat(),
    }

def get_all_ownertask(owner : str):
    return [serialize_task(task) for task in task_collection.find({"owner" : owner})]

def get_all_task(search: Optional[str] = None, skip: int = 0, limit: int = 10):
    query = {}
    if search:
        query = {"$text": {"$search": search}}  # search in question.text

    cursor = task_collection.find(query) .sort("created_at", -1).skip(skip).limit(limit)
    return [serialize_task(task) for task in cursor]


def get_task(task_id : str):
    task = task_collection.find_one({"_id" : ObjectId(task_id)})
    return serialize_task(task) if task else None

def get_user_task(user_name:str):
    return [serialize_task(task) for task in task_collection.find({"owner" : user_name})]

def mock_ai_answer(content: str):
    if not content:
        return "Mock AI could not generate an answer."
    return f"Mock AI Answer: Fake response for — '{content[:50]}'"

def create_task(question_data: dict):
   result = task_collection.insert_one(question_data)
   return get_task(str(result.inserted_id))

def update_upvote(task_id: str, user_id: str):

    existing = upvote_collection.find_one({
        "task_id": task_id,
        "user_id": user_id
    })

    if existing:
        # Remove existing upvote
        upvote_collection.delete_one({
            "task_id": task_id,
            "user_id": user_id
        })

        task_collection.update_one(
            {"_id": ObjectId(task_id)},
            {"$inc": {"upvotes": -1}}
        )

    else:
        # Add upvote
        upvote_collection.insert_one({
            "task_id": task_id,
            "user_id": user_id
        })

        task_collection.update_one(
            {"_id": ObjectId(task_id)},
            {"$inc": {"upvotes": 1}}
        )

    return get_task(task_id)

def update_task(task_id : str, task :PostCreate):
    task_collection.update_one({"_id" : ObjectId(task_id)}, { "$set" :task.dict()})
    return get_task(task_id)

def delete_task(task_id: str, username: str):

    task = task_collection.find_one({"_id": ObjectId(task_id)})

    if not task:
        return None

    if task["owner"] != username:
        return -1

    upvote_collection.delete_many({"task_id": task_id})

    result = task_collection.delete_one({"_id": ObjectId(task_id)})

    return result.deleted_count
    
def hash_password(password : str):
    return pwd_context.hash(password[:72])

def user_serializer(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user.get("name"),
        "email": user.get("email"),
        "followers": user.get("followers", []),
        "following": user.get("following", [])
    }

def search_users_by_query(q: str, skip: int = 0, limit: int = 10) -> list[dict]:
    cursor = (
        user_collection.find({"username": {"$regex": q, "$options": "i"}})
        .skip(skip)
        .limit(limit)
    )
    return [user_serializer(user) for user in cursor]

def get_my_user(user_name:str):
    user= user_collection.find_one({"name" : user_name})
    if user:
        return user_serializer(user)
    return None

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_user(new_user : OAuth2PasswordRequestForm):
    user= user_collection.find_one({"name" : new_user.username})
    if not user :
        return None
    if not verify_password(new_user.password, user["password"]) :
        return None
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": new_user.username}, expires_delta=access_token_expires
    )
    return Token(access_token=access_token, token_type="bearer")

def create_user(new_user : dict):
    new_user["password"] = hash_password(new_user["password"])
    user = user_collection.insert_one(new_user)
    inserted_user = user_collection.find_one({"_id": user.inserted_id})
    return user_serializer(inserted_user)


from dotenv import load_dotenv
import os

load_dotenv()

import requests
import os
from dotenv import load_dotenv

load_dotenv()

def ai_answer(content: str):
    try:
        print("🔥 AI FUNCTION HIT")

        API_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct"

        headers = {
            "Authorization": f"Bearer {os.getenv('HF_API_KEY')}"
        }

        res = requests.post(
            API_URL,
            headers=headers,
            json={
                "inputs": f"Summarize this in 2–3 lines:\n\n{content}"
            }
        )

        result = res.json()

        if isinstance(result, list):
            return result[0]["generated_text"].strip()

        return str(result)

    except Exception as e:
        print("AI ERROR:", e)
        return f"Mock fallback: {content[:50]}"



def search_users_by_query(query: str, skip: int = 0, limit: int = 10):
    results = user_collection.find(
        {"name": {"$regex": query, "$options": "i"}}  
    ).skip(skip).limit(limit)

    return [user_serializer(user) for user in results]


