from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.alert_routes import router as alert_router
from app.api.auth_routes import router as auth_router
from app.api.dashboard_routes import router as dashboard_router
from app.api.history_routes import router as history_router
from app.api.monitoring_routes import router as monitoring_router
from app.api.report_routes import router as report_router
from app.database.database import Base, engine


# ============================================================
# DATABASE
# ============================================================

Base.metadata.create_all(bind=engine)


# ============================================================
# FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="Environmental Monitoring System API",
    version="1.0.0",
    swagger_ui_parameters={
        "persistAuthorization": True
    },
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,

    # Frontend development servers
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# ============================================================
# ROUTERS
# ============================================================

app.include_router(auth_router)
app.include_router(alert_router)
app.include_router(dashboard_router)
app.include_router(history_router)
app.include_router(monitoring_router)
app.include_router(report_router)


# ============================================================
# HOME
# ============================================================

@app.get("/")
def home():
    return {
        "status": "success",
        "message": "Environmental Monitoring System API is running",
    }