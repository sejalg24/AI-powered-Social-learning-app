from datetime import datetime, timedelta, timezone
from config.database import task_collection, user_collection
from bson import ObjectId

def follow_user(current_user: str, target_user: str):
    current = user_collection.find_one({"name": current_user})
    target = user_collection.find_one({"name": target_user})

    if not current or not target:
        return None

    is_following = target_user in current.get("following", [])

    if is_following:
      
        user_collection.update_one(
            {"name": current_user},
            {"$pull": {"following": target_user}}
        )
        user_collection.update_one(
            {"name": target_user},
            {"$pull": {"followers": current_user}}
        )
    else:
      
        user_collection.update_one(
            {"name": current_user},
            {"$addToSet": {"following": target_user}}
        )
        user_collection.update_one(
            {"name": target_user},
            {"$addToSet": {"followers": current_user}}
        )

    updated_current = user_collection.find_one({"name": current_user})
    updated_target = user_collection.find_one({"name": target_user})

    return updated_current.get("following", []),updated_target.get("followers", [])
    
    


