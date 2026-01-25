from datetime import datetime, timedelta, timezone
from config.database import task_collection, user_collection
from bson import ObjectId

def serialize_comment(comment: dict) -> dict:
    return {
        "id": str(comment.get("_id")) if "_id" in comment else None,
         "user_id": comment.get("user_id", "unknown"),
        "content": comment.get("content", ""),
        "created_at": comment.get("created_at") 
                      if isinstance(comment.get("created_at"), datetime) 
                      else datetime.utcnow().isoformat(),
        "replies": [serialize_reply(r) for r in comment.get("replies", [])],
    }
 
def serialize_reply(reply: dict) -> dict:
    return {
        "user_id": reply.get("user_id"),
        "reply": reply.get("reply"),
        "created_at":reply["created_at"] if isinstance(reply["created_at"], datetime) else datetime.utcnow().isoformat(),
    }


def update_comment(task_id: str, comment: dict):
    task = task_collection.find_one({"_id": ObjectId(task_id)})
    if not task:
        return None
    updated_comments = task.get("comments", [])
    updated_comments.append(comment)
    task_collection.update_one({"_id" : ObjectId(task_id)},  {"$set": {"comments": updated_comments}})
    return  [serialize_comment(c) for c in updated_comments]


def update_reply(task_id: str, comment_id:str, reply: dict):
    result = task_collection.update_one({"_id" : ObjectId(task_id),"comments._id": ObjectId(comment_id),},  
                                        {"$push": {"comments.$.replies": reply}})
    task = task_collection.find_one(
        {
            "_id": ObjectId(task_id),
            "comments._id": ObjectId(comment_id),
        },
        {
            "comments.$": 1
        }
    )
    comment = task["comments"][0]

    replies = []
    for r in comment.get("replies", []):
        replies.append(serialize_reply(r))

    return replies

