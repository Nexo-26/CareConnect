import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.config.config import settings
from backend.app.models.base import Base
from backend.app.utils.db import engine

def create_app() -> FastAPI:
    app = FastAPI(
        title="CareConnect API",
        description="HealthTech Telemedicine & Appointment Booking Platform REST API",
        version="1.0"
    )

    # Configure CORS
    origins = [o.strip() for o in settings.ALLOWED_ORIGINS.split(",") if o.strip()]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register global error handlers to ensure all errors match the spec envelope format
    from fastapi.exceptions import RequestValidationError
    from starlette.exceptions import HTTPException as StarletteHTTPException
    from fastapi import Request
    from backend.app.utils.response import error_response

    @app.exception_handler(StarletteHTTPException)
    def http_exception_handler(request: Request, exc: StarletteHTTPException):
        return error_response(message=exc.detail, status_code=exc.status_code)

    @app.exception_handler(RequestValidationError)
    def validation_exception_handler(request: Request, exc: RequestValidationError):
        # Format validation error messages cleanly
        err_msg = "; ".join([f"{'.'.join(str(p) for p in err['loc'])}: {err['msg']}" for err in exc.errors()])
        return error_response(message=f"Validation failed: {err_msg}", status_code=400)

    # Initialize SQLite Database tables on startup if in development
    @app.on_event("startup")
    def on_startup():
        try:
            print("Auto-generating database tables if they do not exist...")
            Base.metadata.create_all(bind=engine)
            print("Database tables initialized successfully.")
        except Exception as e:
            print(f"Error during database automatic schema generation: {e}")

    # Register routers (we will import and register them shortly)
    from backend.app.routes.auth import auth_router
    from backend.app.routes.doctors import doctor_router
    from backend.app.routes.appointments import appointment_router
    from backend.app.routes.prescriptions import prescription_router
    from backend.app.routes.admin import admin_router

    app.include_router(auth_router, prefix="/api")
    app.include_router(doctor_router, prefix="/api")
    app.include_router(appointment_router, prefix="/api")
    app.include_router(prescription_router, prefix="/api")
    app.include_router(admin_router, prefix="/api")

    @app.get("/")
    def read_root():
        return {
            "name": "CareConnect Telemedicine API",
            "version": "1.0",
            "status": "online"
        }

    return app
