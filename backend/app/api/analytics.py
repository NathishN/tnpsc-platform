from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import User
from app.services.analytics_service import AnalyticsService
from app.schemas.schemas import StudentDashboardStats, AdvancedAnalyticsResponse
from app.api.deps import get_current_user

router = APIRouter()


@router.get("/dashboard-stats", response_model=StudentDashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    stats = AnalyticsService.get_student_dashboard_stats(db, current_user.id)
    return stats


@router.get("/advanced", response_model=AdvancedAnalyticsResponse)
def get_advanced_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Sprint 7: Exam Readiness Index, Subject Time & Mastery Matrix, Syllabus Projection, Mistake Health."""
    return AnalyticsService.get_advanced_student_analytics(db, current_user.id)
