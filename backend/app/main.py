import logging
import os
import tempfile
from contextlib import asynccontextmanager, contextmanager
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from starlette.middleware.base import BaseHTTPMiddleware
from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.api import (
    auth, syllabus, materials, questions, mock_tests, pyq,
    current_affairs, analytics, ai, admin, content, wrong_answers, lms,
    revision, gamification, notes, chronology, aptitude, grammar, tamil_grammar, thirukkural
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("tnpsc_academy")


def check_database_connection() -> bool:
    """Verify active database connectivity with SELECT 1."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception:
        logger.exception("Database connectivity check failed")
        return False


@contextmanager
def _startup_lock():
    """Serialize schema initialization and seeding across concurrent Uvicorn workers."""
    lock_path = os.path.join(tempfile.gettempdir(), "tnpsc_academy_startup.lock")
    try:
        import fcntl
    except ImportError:
        yield
        return

    with open(lock_path, "w") as lock_file:
        fcntl.flock(lock_file, fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(lock_file, fcntl.LOCK_UN)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Validate production security settings before accepting traffic
    settings.validate_security()

    # Verify DB connectivity & initialize schema (fail fast on errors)
    if not check_database_connection():
        raise RuntimeError("FATAL: Unable to connect to database during startup.")

    with _startup_lock():
        Base.metadata.create_all(bind=engine)

        from app.core.migrate import run_auto_migrations
        run_auto_migrations(engine)
        logger.info("Database schema and auto-migrations verified.")

        # Auto-seed database with authentic syllabus, units, and PYQs if fresh
        if os.getenv("SKIP_AUTO_SEED", "").lower() not in {"1", "true", "yes"}:
            from app.data.seed import seed_database
            db = SessionLocal()
            try:
                seed_database(db)
            except Exception:
                logger.exception("Database auto-seed failed during startup")
                raise
            finally:
                db.close()

    yield


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Enforce request body size limit via Content-Length header when present
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > settings.MAX_REQUEST_BODY_BYTES:
                    return JSONResponse(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        content={"detail": "Request payload exceeds maximum allowed size."},
                    )
            except ValueError:
                return JSONResponse(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    content={"detail": "Invalid Content-Length header."},
                )

        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none'"
        if settings.is_production():
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        if "/auth/" in request.url.path:
            response.headers["Cache-Control"] = "no-store"
        return response


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="TNPSC Group 4 & VAO Bilingual Examination Preparation Ecosystem - Production API",
    version="2.1.0",
    lifespan=lifespan,
)

# Add Middleware
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "X-Requested-With"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "Validation error in request payload.",
            "errors": exc.errors(),
        },
    )


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    logger.exception("Database error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "A database error occurred while processing your request."},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred."},
    )

# Mount Versioned Routers (/api/v1/*)
api_v1_prefix = settings.API_V1_STR
app.include_router(auth.router, prefix=f"{api_v1_prefix}/auth", tags=["Authentication"])
app.include_router(syllabus.router, prefix=f"{api_v1_prefix}/syllabus", tags=["Syllabus & Examinations"])
app.include_router(materials.router, prefix=f"{api_v1_prefix}/materials", tags=["Study Materials"])
app.include_router(questions.router, prefix=f"{api_v1_prefix}/questions", tags=["Questions & Practice"])
app.include_router(mock_tests.router, prefix=f"{api_v1_prefix}/mock-tests", tags=["Mock Examinations"])
app.include_router(pyq.router, prefix=f"{api_v1_prefix}/pyq", tags=["Previous Year Questions"])
app.include_router(current_affairs.router, prefix=f"{api_v1_prefix}/current-affairs", tags=["Current Affairs"])
app.include_router(analytics.router, prefix=f"{api_v1_prefix}/analytics", tags=["Student Analytics"])
app.include_router(ai.router, prefix=f"{api_v1_prefix}/ai", tags=["AI Tutor & Question Generator"])
app.include_router(revision.router, prefix=f"{api_v1_prefix}/revision", tags=["Spaced-Repetition Revision"])
app.include_router(gamification.router, prefix=f"{api_v1_prefix}/gamification", tags=["Gamification & Badges"])
app.include_router(notes.router, prefix=f"{api_v1_prefix}/notes", tags=["Student Personal Notes"])
app.include_router(chronology.router, prefix=f"{api_v1_prefix}/chronology", tags=["Historical Chronology & Year Master"])
app.include_router(aptitude.router, prefix=f"{api_v1_prefix}/aptitude", tags=["Aptitude & Mental Ability Hub"])
app.include_router(grammar.router, prefix=f"{api_v1_prefix}/grammar", tags=["English Grammar Hub (150 Marks)"])
app.include_router(tamil_grammar.router, prefix=f"{api_v1_prefix}/tamil-grammar", tags=["Tamil Grammar Hub (பொதுத்தமிழ் இலக்கணம்)"])
app.include_router(thirukkural.router, prefix=f"{api_v1_prefix}/thirukkural", tags=["Thirukkural Mastery Hub (திருக்குறள்)"])
app.include_router(content.router, prefix=f"{api_v1_prefix}/content", tags=["Centralized Content CMS"])
app.include_router(wrong_answers.router, prefix=f"{api_v1_prefix}/wrong-answers", tags=["Wrong Answer Notebook"])
app.include_router(lms.router, prefix=f"{api_v1_prefix}/lms", tags=["Chapter LMS & Progress"])
app.include_router(admin.router, prefix=f"{api_v1_prefix}/admin", tags=["Admin Portal"])

# Mount Backward-Compatible Routers (/api/*)
app.include_router(auth.router, prefix="/api/auth", tags=["Auth-Legacy"])
app.include_router(syllabus.router, prefix="/api/syllabus", tags=["Syllabus-Legacy"])
app.include_router(materials.router, prefix="/api/materials", tags=["Materials-Legacy"])
app.include_router(questions.router, prefix="/api/questions", tags=["Questions-Legacy"])
app.include_router(mock_tests.router, prefix="/api/mock-tests", tags=["Mock-Legacy"])
app.include_router(pyq.router, prefix="/api/pyq", tags=["PYQ-Legacy"])
app.include_router(current_affairs.router, prefix="/api/current-affairs", tags=["CA-Legacy"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics-Legacy"])
app.include_router(ai.router, prefix="/api/ai", tags=["AI-Legacy"])
app.include_router(revision.router, prefix="/api/revision", tags=["Revision-Legacy"])
app.include_router(gamification.router, prefix="/api/gamification", tags=["Gamification-Legacy"])
app.include_router(notes.router, prefix="/api/notes", tags=["Notes-Legacy"])
app.include_router(chronology.router, prefix="/api/chronology", tags=["Chronology-Legacy"])
app.include_router(aptitude.router, prefix="/api/aptitude", tags=["Aptitude-Legacy"])
app.include_router(grammar.router, prefix="/api/grammar", tags=["Grammar-Legacy"])
app.include_router(tamil_grammar.router, prefix="/api/tamil-grammar", tags=["TamilGrammar-Legacy"])
app.include_router(thirukkural.router, prefix="/api/thirukkural", tags=["Thirukkural-Legacy"])
app.include_router(content.router, prefix="/api/content", tags=["Content-Legacy"])
app.include_router(wrong_answers.router, prefix="/api/wrong-answers", tags=["WrongAnswers-Legacy"])
app.include_router(lms.router, prefix="/api/lms", tags=["LMS-Legacy"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin-Legacy"])


@app.get("/api/live")
@app.get("/api/v1/live")
def liveness_check():
    return {"status": "alive", "app": settings.PROJECT_NAME, "version": "2.1.0"}


@app.get("/api/ready")
@app.get("/api/v1/ready")
def readiness_check():
    db_ok = check_database_connection()
    if not db_ok:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "not_ready", "database": "disconnected"},
        )
    return {"status": "ready", "database": "connected"}


@app.get("/api/health")
@app.get("/api/v1/health")
def health_check():
    db_ok = check_database_connection()
    if not db_ok:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "status": "unhealthy",
                "app": settings.PROJECT_NAME,
                "version": "2.1.0",
                "database": "disconnected",
                "api_versions": ["v1"],
            },
        )
    return {
        "status": "healthy",
        "app": settings.PROJECT_NAME,
        "version": "2.1.0",
        "database": "connected",
        "api_versions": ["v1"],
    }


@app.get("/")
def root():
    return {
        "message": "Welcome to TNPSC Academy API. Visit /docs for OpenAPI specifications.",
        "platform": "TNPSC Group 4 & VAO AI Learning Ecosystem",
        "version": "2.1.0",
    }
