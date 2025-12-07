from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordRequestForm
from models.task import User, showUser, Token
from crud.crud import create_user, get_user
from auth.oauth import *

router = APIRouter (tags=["User"])

@router.post("/user", response_model = showUser)
def create_User(request : User):
    return create_user(request)

@router.post("/login", response_model = Token)
def login(request : OAuth2PasswordRequestForm = Depends()):
    user = get_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="invalid credentials")
    return user
