from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import tasks, user  # import the routers
from fastapi.staticfiles import StaticFiles
from config import cloudinary_config
app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
         "http://localhost:5173",
        "https://ai-powered-social-learning-app.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(tasks.router)
app.include_router(user.router)

    