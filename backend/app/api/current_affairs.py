"""
Current Affairs Intelligence: 10 categories, static GK linking, weekly/monthly compilations,
monthly exam, bookmarking, admin editorial workflow.
Sprint 6 upgrade.
"""
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import Optional, List

from app.api.deps import get_db, get_current_user, get_current_user_optional, get_current_admin
from app.models.models import (
    User, CurrentAffairs, Bookmark, Subject, Chapter, EducationalChapter, Question,
)
from app.schemas.schemas import CurrentAffairsItem, CurrentAffairsCreate

router = APIRouter()

ALL_CATEGORIES = [
    {"key": "tamil_nadu", "label_en": "Tamil Nadu", "label_ta": "தமிழ்நாடு"},
    {"key": "national", "label_en": "National", "label_ta": "தேசியம்"},
    {"key": "international", "label_en": "International", "label_ta": "சர்வதேசம்"},
    {"key": "economy", "label_en": "Economy", "label_ta": "பொருளாதாரம்"},
    {"key": "science_tech", "label_en": "Science & Technology", "label_ta": "அறிவியல் & தொழில்நுட்பம்"},
    {"key": "environment", "label_en": "Environment", "label_ta": "சுற்றுச்சூழல்"},
    {"key": "govt_schemes", "label_en": "Govt Schemes", "label_ta": "அரசுத் திட்டங்கள்"},
    {"key": "awards", "label_en": "Awards & Honours", "label_ta": "விருதுகள்"},
    {"key": "sports", "label_en": "Sports", "label_ta": "விளையாட்டு"},
    {"key": "appointments", "label_en": "Appointments", "label_ta": "நியமனங்கள்"},
]


@router.get("")
def get_current_affairs(
    category: Optional[str] = None,
    search: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    month: Optional[str] = None,
    linked_subject_id: Optional[str] = None,
    linked_chapter_id: Optional[str] = None,
    only_bookmarked: bool = False,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    query = db.query(CurrentAffairs).filter(CurrentAffairs.is_published == True)

    if category and category != "all":
        query = query.filter(CurrentAffairs.category == category)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                CurrentAffairs.title_en.ilike(search_term),
                CurrentAffairs.title_ta.ilike(search_term),
                CurrentAffairs.summary_en.ilike(search_term),
                CurrentAffairs.summary_ta.ilike(search_term),
            )
        )
    if date_from:
        query = query.filter(CurrentAffairs.publication_date >= date_from)
    if date_to:
        query = query.filter(CurrentAffairs.publication_date <= date_to)
    if month:
        # month format: 'YYYY-MM'
        query = query.filter(CurrentAffairs.publication_date.like(f"{month}%"))
    if linked_subject_id:
        query = query.filter(CurrentAffairs.linked_subject_id == linked_subject_id)
    if linked_chapter_id:
        query = query.filter(CurrentAffairs.linked_chapter_id == linked_chapter_id)

    # Bookmark filtering
    if only_bookmarked and current_user:
        bookmarked_ids = [
            b.item_id for b in
            db.query(Bookmark.item_id)
            .filter(Bookmark.user_id == current_user.id, Bookmark.item_type == "current_affairs")
            .all()
        ]
        query = query.filter(CurrentAffairs.id.in_(bookmarked_ids))

    total = query.count()
    articles = query.order_by(CurrentAffairs.publication_date.desc()).offset(skip).limit(limit).all()

    # Annotate with bookmark status
    bookmark_set = set()
    if current_user:
        bookmark_set = {
            b.item_id for b in
            db.query(Bookmark.item_id)
            .filter(Bookmark.user_id == current_user.id, Bookmark.item_type == "current_affairs")
            .all()
        }

    result = []
    for art in articles:
        item = {
            "id": art.id,
            "title_en": art.title_en,
            "title_ta": art.title_ta,
            "summary_en": art.summary_en,
            "summary_ta": art.summary_ta,
            "content_en": art.content_en,
            "content_ta": art.content_ta,
            "category": art.category,
            "publication_date": art.publication_date,
            "source": art.source,
            "important_facts": art.important_facts or [],
            "related_mcqs": art.related_mcqs or [],
            "verification_status": art.verification_status,
            "tnpsc_relevance": getattr(art, "tnpsc_relevance", None),
            "linked_subject_id": getattr(art, "linked_subject_id", None),
            "linked_chapter_id": getattr(art, "linked_chapter_id", None),
            "is_bookmarked": art.id in bookmark_set,
            "created_at": art.created_at.isoformat() if art.created_at else None,
        }
        result.append(item)

    return result


@router.get("/categories")
def get_categories():
    """Return all 10 current affairs categories."""
    return ALL_CATEGORIES


@router.get("/daily-quiz")
def get_daily_quiz(db: Session = Depends(get_db)):
    """Return up to 10 MCQs from latest published articles for the daily quiz."""
    articles = (
        db.query(CurrentAffairs)
        .filter(CurrentAffairs.is_published == True)
        .order_by(CurrentAffairs.publication_date.desc())
        .limit(10)
        .all()
    )
    mcqs = []
    for art in articles:
        for mcq in (art.related_mcqs or []):
            mcqs.append(mcq)
            if len(mcqs) >= 10:
                break
        if len(mcqs) >= 10:
            break
    return mcqs


@router.get("/compilations")
def get_compilations(
    period: str = Query("daily", pattern="^(daily|weekly|monthly)$"),
    date: Optional[str] = None,
    month: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """
    Get current affairs compilations.
    - daily: articles for a specific date (defaults to today)
    - weekly: articles for the week containing `date`
    - monthly: articles for a given month (YYYY-MM)
    """
    query = db.query(CurrentAffairs).filter(CurrentAffairs.is_published == True)

    if period == "daily":
        target_date = date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
        query = query.filter(CurrentAffairs.publication_date == target_date)
    elif period == "weekly":
        if date:
            try:
                dt = datetime.strptime(date, "%Y-%m-%d")
            except ValueError:
                dt = datetime.now(timezone.utc)
        else:
            dt = datetime.now(timezone.utc)
        # Monday to Sunday of that week
        start_of_week = dt - timedelta(days=dt.weekday())
        end_of_week = start_of_week + timedelta(days=6)
        query = query.filter(
            CurrentAffairs.publication_date >= start_of_week.strftime("%Y-%m-%d"),
            CurrentAffairs.publication_date <= end_of_week.strftime("%Y-%m-%d"),
        )
    elif period == "monthly":
        target_month = month or datetime.now(timezone.utc).strftime("%Y-%m")
        query = query.filter(CurrentAffairs.publication_date.like(f"{target_month}%"))

    articles = query.order_by(CurrentAffairs.publication_date.desc()).all()

    return {
        "period": period,
        "count": len(articles),
        "articles": [
            {
                "id": a.id,
                "title_en": a.title_en,
                "title_ta": a.title_ta,
                "summary_en": a.summary_en,
                "summary_ta": a.summary_ta,
                "category": a.category,
                "publication_date": a.publication_date,
                "important_facts": a.important_facts or [],
            }
            for a in articles
        ],
    }


@router.get("/monthly-exam")
def get_monthly_exam(
    month: Optional[str] = None,
    limit: int = Query(25, ge=5, le=50),
    db: Session = Depends(get_db),
):
    """Generate a monthly current affairs quiz from that month's articles."""
    target_month = month or datetime.now(timezone.utc).strftime("%Y-%m")
    articles = (
        db.query(CurrentAffairs)
        .filter(
            CurrentAffairs.is_published == True,
            CurrentAffairs.publication_date.like(f"{target_month}%"),
        )
        .order_by(CurrentAffairs.publication_date.desc())
        .all()
    )

    mcqs = []
    for art in articles:
        for mcq in (art.related_mcqs or []):
            mcqs.append({**mcq, "article_id": art.id, "article_title": art.title_en})
            if len(mcqs) >= limit:
                break
        if len(mcqs) >= limit:
            break

    return {
        "month": target_month,
        "total_articles": len(articles),
        "total_questions": len(mcqs),
        "questions": mcqs,
    }


@router.post("/{article_id}/bookmark")
def toggle_bookmark_article(
    article_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Toggle bookmark on a current affairs article."""
    article = db.query(CurrentAffairs).filter(CurrentAffairs.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    existing = (
        db.query(Bookmark)
        .filter(
            Bookmark.user_id == current_user.id,
            Bookmark.item_type == "current_affairs",
            Bookmark.item_id == article_id,
        )
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
        return {"article_id": article_id, "is_bookmarked": False}
    else:
        bm = Bookmark(user_id=current_user.id, item_type="current_affairs", item_id=article_id)
        db.add(bm)
        db.commit()
        return {"article_id": article_id, "is_bookmarked": True}


@router.get("/{article_id}/static-gk")
def get_static_gk_link(
    article_id: str,
    db: Session = Depends(get_db),
):
    """Return linked Subject, Chapter, EducationalChapter, and related verified PYQs for an article."""
    article = db.query(CurrentAffairs).filter(CurrentAffairs.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    result: dict = {
        "article_id": article_id,
        "tnpsc_relevance": getattr(article, "tnpsc_relevance", None),
        "linked_subject": None,
        "linked_chapter": None,
        "linked_educational_chapters": [],
        "related_questions": [],
    }

    subject_id = getattr(article, "linked_subject_id", None)
    chapter_id = getattr(article, "linked_chapter_id", None)

    if subject_id:
        sub = db.query(Subject).filter(Subject.id == subject_id).first()
        if sub:
            result["linked_subject"] = {
                "id": sub.id, "code": sub.code,
                "title_en": sub.title_en, "title_ta": sub.title_ta,
            }

    if chapter_id:
        ch = db.query(Chapter).filter(Chapter.id == chapter_id).first()
        if ch:
            result["linked_chapter"] = {
                "id": ch.id, "title_en": ch.title_en, "title_ta": ch.title_ta,
            }

        # Find matching educational chapters
        try:
            ed_chapters = (
                db.query(EducationalChapter)
                .filter(
                    EducationalChapter.status == "published",
                    EducationalChapter.verification_status == "verified",
                )
                .all()
            )
            # Simple keyword matching from article title
            for ec in ed_chapters:
                combined = ((ec.title_en or "") + " " + (ec.title_ta or "")).lower()
                article_terms = [t.lower() for t in (article.title_en or "").split() if len(t) > 3]
                if any(t in combined for t in article_terms):
                    result["linked_educational_chapters"].append({
                        "id": ec.id, "slug": ec.slug,
                        "title_en": ec.title_en, "title_ta": ec.title_ta,
                        "subject_code": ec.subject_code,
                    })
        except Exception:
            pass

    # Related verified PYQs from the same chapter
    if chapter_id:
        try:
            related = (
                db.query(Question)
                .filter(Question.chapter_id == chapter_id, Question.is_verified == True)
                .limit(5)
                .all()
            )
            for rq in related:
                result["related_questions"].append({
                    "id": rq.id,
                    "question_text_en": rq.question_text_en,
                    "question_text_ta": rq.question_text_ta,
                    "exam_year": rq.exam_year,
                    "difficulty": rq.difficulty,
                })
        except Exception:
            pass

    return result


# ==============================================================================
# ADMIN EDITORIAL WORKFLOW
# ==============================================================================

@router.post("/admin", status_code=201)
def admin_create_article(
    data: CurrentAffairsCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Admin: Create a new current affairs article (defaults to draft)."""
    article = CurrentAffairs(
        title_en=data.title_en,
        title_ta=data.title_ta,
        summary_en=data.summary_en,
        summary_ta=data.summary_ta,
        content_en=data.content_en,
        content_ta=data.content_ta,
        category=data.category,
        publication_date=data.publication_date,
        source=data.source,
        important_facts=data.important_facts,
        related_mcqs=data.related_mcqs,
        verification_status="draft",
        is_published=False,
        source_origin=getattr(data, "source_origin", "editorial"),
    )
    # Set optional Sprint 6 fields
    if hasattr(data, "tnpsc_relevance") and data.tnpsc_relevance:
        article.tnpsc_relevance = data.tnpsc_relevance
    if hasattr(data, "linked_subject_id") and data.linked_subject_id:
        article.linked_subject_id = data.linked_subject_id
    if hasattr(data, "linked_chapter_id") and data.linked_chapter_id:
        article.linked_chapter_id = data.linked_chapter_id

    db.add(article)
    db.commit()
    db.refresh(article)
    return {"status": "created", "id": article.id, "verification_status": "draft"}


@router.post("/admin/{article_id}/verify")
def admin_verify_article(
    article_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Admin: Verify a current affairs article (draft -> verified)."""
    article = db.query(CurrentAffairs).filter(CurrentAffairs.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    article.verification_status = "verified"
    article.verified_by = admin.id
    article.verified_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.commit()
    return {"status": "verified", "id": article_id}


@router.post("/admin/{article_id}/publish")
def admin_publish_article(
    article_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """
    Admin: Publish a current affairs article.
    RULE: ai_generated/unverified articles cannot be published without verification first.
    """
    article = db.query(CurrentAffairs).filter(CurrentAffairs.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    source_origin = getattr(article, "source_origin", "editorial") or "editorial"
    verification = article.verification_status or "draft"

    if source_origin == "ai_generated" and verification != "verified":
        raise HTTPException(
            status_code=400,
            detail="AI-generated articles must be verified by an admin before publishing."
        )

    if verification == "draft":
        raise HTTPException(
            status_code=400,
            detail="Article must be verified before publishing. Use /admin/{id}/verify first."
        )

    article.verification_status = "published"
    article.is_published = True
    db.commit()
    return {"status": "published", "id": article_id}
