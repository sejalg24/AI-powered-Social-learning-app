from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import tasks, user  # import the routers
from fastapi.staticfiles import StaticFiles
app = FastAPI()

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(tasks.router)
app.include_router(user.router)

    