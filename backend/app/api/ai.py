"""
AI Tutor, Wrong-Answer Explanation, Performance Insights, and Conversation History endpoints.
Sprint 6: RAG grounded on verified content, usage rate limits, real performance insights.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

from app.api.deps import get_db, get_current_user, get_current_user_optional
from app.models.models import User
from app.services.ai_service import AITutorService
from app.schemas.schemas import (
    AIChatRequest, AIChatResponse,
    AIQuestionGenerateRequest, AIQuestionGenerateResponse,
    AIPerformanceAnalysisResponse,
    AIExplainWrongAnswerRequest, AIExplainWrongAnswerResponse,
)
from app.core.rate_limit import ai_usage_limiter

router = APIRouter()

# --- Rate limit configuration ---
AI_CHAT_MAX_PER_HOUR = 60
AI_EXPLAIN_MAX_PER_HOUR = 120
AI_WINDOW_SECONDS = 3600


def _check_ai_rate_limit(user_id: str, endpoint: str, max_events: int = AI_CHAT_MAX_PER_HOUR):
    """Check per-user AI usage rate limit. Raises 429 if exceeded."""
    key = f"ai:{endpoint}:{user_id}"
    allowed, retry_after = ai_usage_limiter.check_and_record(key, max_events, AI_WINDOW_SECONDS)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=f"AI usage limit reached ({max_events}/hour). Try again in {retry_after}s.",
            headers={"Retry-After": str(retry_after)},
        )


@router.post("/chat", response_model=AIChatResponse)
async def chat_with_ai(
    request: AIChatRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    user_key = current_user.id if current_user else "anonymous"
    _check_ai_rate_limit(user_key, "chat", AI_CHAT_MAX_PER_HOUR)

    result = await AITutorService.generate_response(
        db=db,
        message=request.message,
        language=request.language or (current_user.preferred_language if current_user else "ta") or "ta",
        history=request.history,
        user_id=current_user.id if current_user else None
    )
    return AIChatResponse(**result)


@router.post("/generate-questions", response_model=AIQuestionGenerateResponse)
def generate_questions(
    request: AIQuestionGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    _check_ai_rate_limit(current_user.id, "generate", AI_CHAT_MAX_PER_HOUR)

    questions = AITutorService.generate_topic_questions(
        db=db,
        topic=request.topic,
        num_questions=request.num_questions or 5,
        difficulty=request.difficulty or "medium"
    )
    return AIQuestionGenerateResponse(
        generated_count=len(questions),
        topic=request.topic,
        questions=questions
    )


@router.get("/recommendations")
def get_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from app.services.analytics_service import AnalyticsService
    stats = AnalyticsService.get_student_dashboard_stats(db, current_user.id)
    weak_topics_names = [w.get("topic", "") for w in stats.get("weak_topics", [])]
    recs = AITutorService.generate_personalized_recommendations(
        subject_stats=stats.get("subject_accuracy", []),
        overall_accuracy=stats.get("average_accuracy", 50.0),
        weak_topics=weak_topics_names
    )
    return recs


@router.get("/performance-insights", response_model=AIPerformanceAnalysisResponse)
def get_performance_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Real performance insights - no static/hardcoded strong/weak areas."""
    lang = current_user.preferred_language or "ta"
    result = AITutorService.get_real_performance_insights(db, current_user.id, lang)
    return AIPerformanceAnalysisResponse(**result)


@router.post("/explain-wrong-answer", response_model=AIExplainWrongAnswerResponse)
def explain_wrong_answer(
    request: AIExplainWrongAnswerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Explain why a selected option is wrong and why the correct option is right."""
    _check_ai_rate_limit(current_user.id, "explain", AI_EXPLAIN_MAX_PER_HOUR)

    result = AITutorService.explain_wrong_answer(
        db=db,
        question_id=request.question_id,
        selected_option=request.selected_option,
        language=request.language or current_user.preferred_language or "ta",
        user_id=current_user.id,
    )

    if result.get("error"):
        raise HTTPException(status_code=result.get("status", 404), detail=result["error"])

    return AIExplainWrongAnswerResponse(**result)


@router.get("/conversations")
def get_conversation_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve saved AI conversation history for the current user."""
    messages = AITutorService.get_conversation_history(db, current_user.id)
    return {"messages": messages, "total": len(messages)}
