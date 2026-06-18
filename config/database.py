from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()


MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)

try:
    client.admin.command("ping")
    print("Connected to MongoDB!")
except Exception as e:
    print("Error:", e)

db = client["taskdb"]

task_collection = db["tasks"]
user_collection = db["user"]
upvote_collection = db["upvotes"]

task_collection.create_index([("text", "text")])

user_collection.create_index("username")
