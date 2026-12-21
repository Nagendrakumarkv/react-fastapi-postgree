from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import attachments, auth, email, notifications, projects, tasks, websocket
from app.database import Base, engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables for this development example.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Project Management System API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router, prefix="/api/v1")
app.include_router(tasks.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(attachments.router, prefix="/api/v1")
app.include_router(websocket.router)
app.include_router(notifications.router, prefix="/api/v1")
app.include_router(email.router, prefix="/api/v1")


@app.get("/")
def root():
    return {"message": "Project Management System API is running"}


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "project-management-system",
    }
