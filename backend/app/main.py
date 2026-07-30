from fastapi import FastAPI

from app.database.database import Base, engine
from app.database import models
from app.api.auth_routes import router as auth_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Environmental Monitoring System API",
    version="1.0.0"
)

# Register API routes
app.include_router(auth_router)


@app.get("/")
def home():
    return {
        "status": "success",
        "message": "Environmental Monitoring System API is running"
    }