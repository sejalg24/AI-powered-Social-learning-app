from fastapi import APIRouter, HTTPException, Depends
from typing import Annotated, List
from models.task import Task, TaskResponse
from crud.crud import *
from auth.oauth import get_current_user, TokenData

router = APIRouter(prefix= "/task" ,tags= ["Tasks"])

@router.get("/", response_model = List[TaskResponse])
def read_tasks(current_user: Annotated[TokenData, Depends(get_current_user)]):
    return get_all_task(current_user.name)

@router.get("/{task_id}", response_model = TaskResponse)
def read_task(task_id : str, current_user : Annotated[TokenData, Depends(get_current_user)]):
    task= get_task(task_id)
    if not task :
        raise HTTPException(status_code=404, detail = "Task not found")
    return task

@router.post("/", response_model = TaskResponse)
def create_tasks(task: Task, current_user : Annotated[TokenData, Depends(get_current_user)]):
    task_dict = task.dict()
    task_dict["owner"] = current_user.name
    return create_task(task_dict)

@router.put("/{task_id}", response_model = TaskResponse)
def update_tasks(task_id : str, task:Task):
    updated = update_task(task_id, task)
    if not updated:
        raise HTTPException(status_code=404, detail = "Task not found")
    return updated

@router.delete("/{task_id}")
def delete_tasks(task_id : str):
    deleted_count = delete_task(task_id)
    if deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")

    return {"message": "Task deleted successfully"}
