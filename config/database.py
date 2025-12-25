from pymongo import MongoClient

uri = "mongodb+srv://sejal2208:sejal@cluster0.r70no8p.mongodb.net/?appName=Cluster0"
client = MongoClient(uri)

try:
    client.admin.command("ping")
    print("Connected to MongoDB!")
except Exception as e:
    print("Error:", e)

db = client["taskdb"]

task_collection = db["tasks"]
user_collection = db["user"]

# Create a text index on the nested field
task_collection.create_index([("text", "text")])

user_collection.create_index("username")
