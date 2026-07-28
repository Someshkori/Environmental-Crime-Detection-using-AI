from fastapi import FastAPI

from app.database.database import Base, engine
from app.database import models

# Create all database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Environmental Monitoring System API",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "status": "success",
        "message": "Environmental Monitoring System API is running"
    }