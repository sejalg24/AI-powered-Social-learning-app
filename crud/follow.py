from pymongo import ReturnDocument
from config.database import user_collection


def follow_user(current_user: str, target_user: str):
    if current_user == target_user:
        doc = user_collection.find_one(
            {"name": current_user}, {"following": 1, "followers": 1}
        )
        if not doc:
            return None
        return doc.get("following", []), doc.get("followers", [])

    current = user_collection.find_one({"name": current_user}, {"following": 1})
    target = user_collection.find_one({"name": target_user}, {"_id": 1})

    if not current or not target:
        return None

    is_following = target_user in current.get("following", [])
    op_current = {"$pull": {"following": target_user}} if is_following else {"$addToSet": {"following": target_user}}
    op_target = {"$pull": {"followers": current_user}} if is_following else {"$addToSet": {"followers": current_user}}

    updated_current = user_collection.find_one_and_update(
        {"name": current_user},
        op_current,
        projection={"following": 1},
        return_document=ReturnDocument.AFTER,
    )
    updated_target = user_collection.find_one_and_update(
        {"name": target_user},
        op_target,
        projection={"followers": 1},
        return_document=ReturnDocument.AFTER,
    )

    return (
        updated_current.get("following", []) if updated_current else [],
        updated_target.get("followers", []) if updated_target else [],
    )
