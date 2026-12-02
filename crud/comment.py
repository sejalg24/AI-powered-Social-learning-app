from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from pymongo import ReturnDocument
from config.database import task_collection


def _parse_object_id(value: str):
    try:
        return ObjectId(value)
    except InvalidId:
        return None


def serialize_comment(comment: dict) -> dict:
    created_at = comment.get("created_at")
    if not isinstance(created_at, (datetime, str)):
        created_at = datetime.utcnow().isoformat()
    return {
        "id": str(comment.get("_id")) if "_id" in comment else None,
        "user_id": comment.get("user_id", "unknown"),
        "content": comment.get("content", ""),
        "created_at": created_at,
        "replies": [serialize_reply(r) for r in comment.get("replies", [])],
    }


def serialize_reply(reply: dict) -> dict:
    created_at = reply.get("created_at")
    if not isinstance(created_at, (datetime, str)):
        created_at = datetime.utcnow().isoformat()
    return {
        "user_id": reply.get("user_id"),
        "reply": reply.get("reply"),
        "created_at": created_at,
    }


def update_comment(task_id: str, comment: dict):
    oid = _parse_object_id(task_id)
    if not oid:
        return None

    updated_task = task_collection.find_one_and_update(
        {"_id": oid},
        {"$push": {"comments": comment}},
        projection={"comments": 1},
        return_document=ReturnDocument.AFTER,
    )
    if not updated_task:
        return None

    return [serialize_comment(c) for c in updated_task.get("comments", [])]


def update_reply(task_id: str, comment_id: str, reply: dict):
    task_oid = _parse_object_id(task_id)
    comment_oid = _parse_object_id(comment_id)
    if not task_oid or not comment_oid:
        return None

    updated_task = task_collection.find_one_and_update(
        {"_id": task_oid, "comments._id": comment_oid},
        {"$push": {"comments.$.replies": reply}},
        projection={"comments.$": 1},
        return_document=ReturnDocument.AFTER,
    )
    if not updated_task or not updated_task.get("comments"):
        return None

    comment = updated_task["comments"][0]
    return [serialize_reply(r) for r in comment.get("replies", [])]
