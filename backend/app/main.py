from fastapi import FastAPI

from app.api.alert_routes import router as alert_router
from app.api.auth_routes import router as auth_router
from app.api.dashboard_routes import router as dashboard_router
from app.api.monitoring_routes import router as monitoring_router
from app.api.report_routes import router as report_router
from app.database.database import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Environmental Monitoring System API",
    version="1.0.0",
    swagger_ui_parameters={"persistAuthorization": True},
)

app.include_router(auth_router)
app.include_router(alert_router)
app.include_router(dashboard_router)
app.include_router(monitoring_router)
app.include_router(report_router)


@app.get("/")
def home():
    return {
        "status": "success",
        "message": "Environmental Monitoring System API is running",
    }