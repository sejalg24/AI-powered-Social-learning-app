from bson import ObjectId
from models.task import Task, Token
from config.database import task_collection, user_collection
from models.task import User
from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone
from auth.auth import *
from fastapi.security import OAuth2PasswordRequestForm
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto") 

def serialize_task(task) ->dict:
    return{
        "id" : str(task["_id"]),
        "title" : task["title"],
        "description" : task.get("description"),
        "completed" : task["completed"],
        "owner" : str(task.get("owner", "unknown"))
    }


def get_all_task(owner : str):
    return [serialize_task(task) for task in task_collection.find({"owner" : owner})]

def get_task(task_id : str):
    task = task_collection.find_one({"_id" : ObjectId(task_id)})
    return serialize_task(task) if task else None

def create_task(task_data: dict):
   result = task_collection.insert_one(task_data)
   return get_task(str(result.inserted_id))

def update_task(task_id : str, task :Task):
    task_collection.update_one({"_id" : ObjectId(task_id)}, { "$set" :task.dict()})
    return get_task(task_id)

def delete_task(task_id : str):
    result = task_collection.delete_one({"_id" : ObjectId(task_id)})
    return result.deleted_count

def hash_password(password : str):
    return pwd_context.hash(password[:72])

def serialize_user(user) ->dict:
    return{
        "name" : user["name"],
        "email" : user["email"],
    }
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

def create_user(new_user : User):
  
    new_user.password = hash_password(new_user.password)
    user = user_collection.insert_one(new_user.dict())
    inserted_user = user_collection.find_one({"_id": user.inserted_id})
    return {"name": inserted_user["name"], "email": inserted_user["email"]}


def mock_ai_answer(content: str):
    if not content:
        return "Mock AI could not generate an answer."
    return f"Mock AI Answer: Fake response for — '{content[:50]}'"


