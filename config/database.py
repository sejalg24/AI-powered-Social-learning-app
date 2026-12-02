from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(
    MONGO_URI,
    maxPoolSize=50,
    minPoolSize=5,
    serverSelectionTimeoutMS=5000,
)

try:
    client.admin.command("ping")
    print("Connected to MongoDB!")
except Exception as e:
    print("Error:", e)

db = client["taskdb"]

task_collection = db["tasks"]
user_collection = db["user"]
upvote_collection = db["upvotes"]

# Indexes matching actual query & sort patterns (no schema change)
task_collection.create_index([("text", "text")])
task_collection.create_index([("created_at", -1)])
task_collection.create_index([("owner", 1), ("created_at", -1)])

user_collection.create_index("name")

upvote_collection.create_index([("task_id", 1), ("user_id", 1)])
