from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.models import user, task
from app.api.v1 import auth, users, tasks

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PrimeTrade API",
    version="1.0.0",
    description="Scalable REST API with Auth & Role-Based Access"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(tasks.router)

@app.get("/")
def root():
    return {"message": "PrimeTrade API is running"}