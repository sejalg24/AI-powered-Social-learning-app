from fastapi import APIRouter, HTTPException, Depends, Query
from fastapi.security import OAuth2PasswordRequestForm
from models.task import User, showUser, Token, FollowResponse
from crud.crud import create_user, get_user, get_my_user, search_users_by_query
from auth.oauth import *
from crud.follow import *
from typing import List 
from datetime import datetime, date, time, timedelta

router = APIRouter (tags=["User"])

@router.post("/user", response_model = showUser)
def create_User(request : User):
    user_dict = request.dict()
    user_dict["followers"] = []
    user_dict["following"] = []
    user_dict["created_at"] = datetime.utcnow()
    return create_user(user_dict)

@router.post("/login", response_model = Token)
def login(request : OAuth2PasswordRequestForm = Depends()):
    user = get_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="invalid credentials")
    return user

@router.put("/{user_name}/follow", response_model=FollowResponse)
def update_followings(user_name: str, current_user: Annotated[TokenData, Depends(get_current_user)]):
    following_list, followers_list = follow_user(current_user.name, user_name)
    return {
        "following": following_list,
        "followers": followers_list
    }


@router.get("/me")
def read_current_user(current_user: Annotated[TokenData, Depends(get_current_user)]):
   user = get_my_user(current_user.name)
   if not user:
        raise HTTPException(status_code=404, detail="User not found")
   return user


@router.get("/{user_name}", response_model= showUser)
def get_userr(user_name:str):
    user = get_my_user(user_name)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.get("/user/search")
def search_users(
    q: str = Query(..., description="Username to search"),
    skip: int = 0,
    limit: int = 10
):
    users = search_users_by_query(q, skip, limit)
    if not users:
        raise HTTPException(status_code=404, detail="User not found")
    return users

