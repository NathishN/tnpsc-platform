"""
Adaptive Personalized Study Planner (Sprint 7)
Generates milestone-based weekly schedules from target exam, target date, daily hours,
and real student weak/strong subject analytics. Supports interactive task completion & rebalancing.
"""
from datetime import datetime, date, timedelta, timezone
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import StudyPlan, User, WrongAnswerEntry
from app.schemas.schemas import StudyPlanCreate, StudyPlanItem, PlannerTaskToggleRequest
from app.api.deps import get_current_user
from app.services.analytics_service import AnalyticsService

router = APIRouter()


def _compute_days_and_phase(target_date: Optional[str], prep_level: str = "beginner") -> tuple:
    today = datetime.now(timezone.utc).date()
    days_remaining = None
    if target_date:
        try:
            td = datetime.strptime(target_date[:10], "%Y-%m-%d").date()
            days_remaining = max(0, (td - today).days)
        except ValueError:
            days_remaining = None

    if days_remaining is not None:
        if days_remaining <= 30:
            phase = "revision_sprint"
        elif days_remaining <= 90:
            phase = "intensive"
        else:
            phase = "foundation"
    else:
        phase = "intensive" if prep_level == "intermediate" else ("revision_sprint" if prep_level == "advanced" else "foundation")

    return days_remaining, phase


def _build_milestones(target_date: Optional[str], days_remaining: Optional[int], phase: str) -> List[Dict[str, Any]]:
    today = datetime.now(timezone.utc).date()
    total_days = days_remaining if (days_remaining and days_remaining > 14) else 120

    p1_end = today + timedelta(days=int(total_days * 0.45))
    p2_end = today + timedelta(days=int(total_days * 0.80))
    p3_end = today + timedelta(days=total_days)

    return [
        {
            "phase": "Phase 1: Foundation & Samacheer Core",
            "phase_ta": "நிலை 1: அடிப்படை மற்றும் சமச்சீர் பாடநூல்",
            "target_date": p1_end.isoformat(),
            "focus": "Complete General Tamil Grammar & Literature + Core Polity/History chapters",
            "status": "completed" if phase in ("intensive", "revision_sprint") else "in_progress",
        },
        {
            "phase": "Phase 2: PYQ Mastery & Sectional Tests",
            "phase_ta": "நிலை 2: முந்தைய ஆண்டு வினாக்கள் & பிரிவுத் தேர்வுகள்",
            "target_date": p2_end.isoformat(),
            "focus": "Solve 10+ years of TNPSC PYQs, clear Wrong Answer Notebook & weak areas",
            "status": "in_progress" if phase == "intensive" else ("completed" if phase == "revision_sprint" else "upcoming"),
        },
        {
            "phase": "Phase 3: Full-Length Mock & Revision Sprint",
            "phase_ta": "நிலை 3: முழு மாதிரித் தேர்வு & விரைவுத் திருப்புதல்",
            "target_date": p3_end.isoformat(),
            "focus": "3-hour CBT mock tests, SM-2 spaced revision & Thirukkural/Current Affairs",
            "status": "in_progress" if phase == "revision_sprint" else "upcoming",
        },
    ]


def _calculate_adherence(weekly_schedule: List[Dict[str, Any]]) -> float:
    total_slots = sum(len(d.get("slots", [])) for d in weekly_schedule)
    if total_slots == 0:
        return 0.0
    done_slots = sum(
        1 for d in weekly_schedule for s in d.get("slots", []) if s.get("completed")
    )
    return round((done_slots / total_slots) * 100.0, 1)


def generate_tnpsc_schedule(
    daily_hours: float,
    strong: list,
    weak: list,
    target_exam: str = "TNPSC Group 4",
    target_date: Optional[str] = None,
    prep_level: str = "beginner",
    unresolved_mistakes_count: int = 0,
) -> dict:
    days_remaining, phase = _compute_days_and_phase(target_date, prep_level)

    # Adaptive time split: boost weak areas or revision sprint
    tamil_ratio = 0.45
    gs_ratio = 0.35
    apt_ratio = 0.20

    weak_lower = " ".join(weak).lower()
    if "aptitude" in weak_lower or "math" in weak_lower:
        apt_ratio = 0.25
        tamil_ratio = 0.42
        gs_ratio = 0.33
    elif "tamil" in weak_lower:
        tamil_ratio = 0.52
        gs_ratio = 0.30
        apt_ratio = 0.18

    tamil_hours = max(1.0, round(daily_hours * tamil_ratio, 1))
    gs_hours = max(0.8, round(daily_hours * gs_ratio, 1))
    aptitude_hours = max(0.5, round(daily_hours * apt_ratio, 1))

    primary_weak = weak[0] if weak else "Indian Polity & Aptitude"
    mistake_slot_note = (
        f"Clear {unresolved_mistakes_count} unresolved items in Wrong Answer Notebook"
        if unresolved_mistakes_count > 0
        else "Review bookmarked questions & SM-2 revision queue"
    )

    days = [
        {
            "day": "Monday (திங்கள்)",
            "slots": [
                {"subject": "General Tamil (பொதுத்தமிழ்)", "topic": "பகுதி அ: இலக்கணம் - வேர்ச்சொல், பொருத்துதல்", "duration": f"{tamil_hours} hrs", "completed": False},
                {"subject": "Indian Polity", "topic": "Preamble & Fundamental Rights (Articles 12-35)", "duration": f"{gs_hours} hrs", "completed": False},
                {"subject": "Aptitude", "topic": "Simplification & BODMAS shortcuts", "duration": f"{aptitude_hours} hrs", "completed": False},
            ],
            "goal": "Attempt 25 Tamil Questions & 10 Aptitude MCQs",
        },
        {
            "day": "Tuesday (செவ்வாய்)",
            "slots": [
                {"subject": "General Tamil (பொதுத்தமிழ்)", "topic": "பகுதி ஆ: இலக்கியம் - திருக்குறள், நாலடியார்", "duration": f"{tamil_hours} hrs", "completed": False},
                {"subject": "History & Culture", "topic": "Indus Valley Civilization & Sangam Age", "duration": f"{gs_hours} hrs", "completed": False},
                {"subject": "Aptitude", "topic": "Percentage formulas & calculations", "duration": f"{aptitude_hours} hrs", "completed": False},
            ],
            "goal": "Complete 30 Sangam Literature facts",
        },
        {
            "day": "Wednesday (புதன்)",
            "slots": [
                {"subject": "General Tamil (பொதுத்தமிழ்)", "topic": "பகுதி இ: பாரதியார், பாரதிதாசன் படைப்புகள்", "duration": f"{tamil_hours} hrs", "completed": False},
                {"subject": "TN Administration", "topic": "Human Development Indicators & Welfare Schemes", "duration": f"{gs_hours} hrs", "completed": False},
                {"subject": f"Weak-Area Focus: {primary_weak}", "topic": mistake_slot_note, "duration": f"{aptitude_hours} hrs", "completed": False},
            ],
            "goal": "Read Tamil Nadu Welfare Schemes current affairs",
        },
        {
            "day": "Thursday (வியாழன்)",
            "slots": [
                {"subject": "General Tamil (பொதுத்தமிழ்)", "topic": "பகுதி அ: அகரவரிசைப்படுத்துதல், ஒலி வேறுபாடு", "duration": f"{tamil_hours} hrs", "completed": False},
                {"subject": "Geography", "topic": "Physical Geography of Tamil Nadu & Monsoon", "duration": f"{gs_hours} hrs", "completed": False},
                {"subject": "Aptitude", "topic": "HCF and LCM short tricks", "duration": f"{aptitude_hours} hrs", "completed": False},
            ],
            "goal": "Practice 20 HCF/LCM problems",
        },
        {
            "day": "Friday (வெள்ளி)",
            "slots": [
                {"subject": "General Tamil (பொதுத்தமிழ்)", "topic": "ஐம்பெருங்காப்பியங்கள், ஐஞ்சிறுங்காப்பியங்கள்", "duration": f"{tamil_hours} hrs", "completed": False},
                {"subject": "Indian Economy", "topic": "Planning Commission, NITI Aayog, Five Year Plans", "duration": f"{gs_hours} hrs", "completed": False},
                {"subject": "Aptitude", "topic": "Simple Interest & Compound Interest formulas", "duration": f"{aptitude_hours} hrs", "completed": False},
            ],
            "goal": "Attempt Sectional Test on Economy & Tamil",
        },
        {
            "day": "Saturday (சனி)",
            "slots": [
                {"subject": "Comprehensive Revision", "topic": "Weekly Revision of Tamil & General Studies", "duration": f"{round(tamil_hours + gs_hours, 1)} hrs", "completed": False},
                {"subject": "Error & Revision Sync", "topic": mistake_slot_note, "duration": f"{aptitude_hours} hrs", "completed": False},
            ],
            "goal": "Review all Bookmarked Questions & Incorrect Answers",
        },
        {
            "day": "Sunday (ஞாயிறு)",
            "slots": [
                {"subject": "Full Mock Exam", "topic": f"{target_exam} Official Pattern CBT Mock", "duration": "3.0 hrs", "completed": False},
                {"subject": "Mock Test Analysis", "topic": "Deep dive into weak areas and error log", "duration": "1.0 hr", "completed": False},
            ],
            "goal": "Analyze mistakes, update error log and set next week's targets",
        },
    ]

    milestones = _build_milestones(target_date, days_remaining, phase)

    return {
        "weekly_schedule": days,
        "daily_breakdown": {
            "tamil_hours": tamil_hours,
            "general_studies_hours": gs_hours,
            "aptitude_hours": aptitude_hours,
        },
        "days_remaining": days_remaining,
        "study_phase": phase,
        "milestones": milestones,
        "adherence_percentage": 0.0,
        "weak_subjects_focused": weak,
        "strong_subjects": strong,
        "key_rules": [
            "Allocate ~45% of daily time to General Tamil for merit rank qualification.",
            "Resolve Wrong Answer Notebook items twice consecutively to master them.",
            "Take one full-length 3-hour CBT mock test every Sunday.",
        ],
    }


def _enrich_schedule_metadata(plan: StudyPlan) -> dict:
    sched = dict(plan.schedule_data or {})
    days_remaining, phase = _compute_days_and_phase(plan.target_date)
    sched["days_remaining"] = days_remaining
    if "study_phase" not in sched:
        sched["study_phase"] = phase
    if "milestones" not in sched:
        sched["milestones"] = _build_milestones(plan.target_date, days_remaining, sched["study_phase"])
    sched["adherence_percentage"] = _calculate_adherence(sched.get("weekly_schedule", []))
    return sched


@router.get("", response_model=StudyPlanItem)
def get_user_study_plan(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = (
        db.query(StudyPlan)
        .filter(StudyPlan.user_id == current_user.id, StudyPlan.is_active == True)
        .order_by(StudyPlan.created_at.desc())
        .first()
    )

    if not plan:
        stats = AnalyticsService.get_student_dashboard_stats(db, current_user.id)
        weak = [w.get("topic", "") for w in stats.get("weak_topics", [])] or ["Indian Polity", "Aptitude"]
        unresolved = (
            db.query(WrongAnswerEntry)
            .filter(WrongAnswerEntry.user_id == current_user.id, WrongAnswerEntry.is_resolved == False)
            .count()
        )
        schedule = generate_tnpsc_schedule(
            daily_hours=4.0,
            strong=["General Tamil"],
            weak=weak,
            target_exam="TNPSC Group 4",
            prep_level=current_user.preparation_level or "beginner",
            unresolved_mistakes_count=unresolved,
        )
        plan = StudyPlan(
            user_id=current_user.id,
            target_exam="TNPSC Group 4",
            daily_hours=4.0,
            schedule_data=schedule,
            is_active=True,
        )
        db.add(plan)
        db.commit()
        db.refresh(plan)

    return StudyPlanItem(
        id=plan.id,
        target_exam=plan.target_exam,
        target_date=plan.target_date,
        daily_hours=plan.daily_hours,
        schedule=_enrich_schedule_metadata(plan),
        is_active=plan.is_active,
    )


@router.post("/generate", response_model=StudyPlanItem)
def generate_study_plan(
    data: StudyPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(StudyPlan).filter(StudyPlan.user_id == current_user.id).update({"is_active": False})

    unresolved = (
        db.query(WrongAnswerEntry)
        .filter(WrongAnswerEntry.user_id == current_user.id, WrongAnswerEntry.is_resolved == False)
        .count()
    )
    schedule = generate_tnpsc_schedule(
        daily_hours=data.daily_hours,
        strong=data.strong_subjects,
        weak=data.weak_subjects,
        target_exam=data.target_exam,
        target_date=data.target_date,
        prep_level=current_user.preparation_level or "beginner",
        unresolved_mistakes_count=unresolved,
    )
    plan = StudyPlan(
        user_id=current_user.id,
        target_exam=data.target_exam,
        target_date=data.target_date,
        daily_hours=data.daily_hours,
        schedule_data=schedule,
        is_active=True,
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)

    return StudyPlanItem(
        id=plan.id,
        target_exam=plan.target_exam,
        target_date=plan.target_date,
        daily_hours=plan.daily_hours,
        schedule=plan.schedule_data,
        is_active=plan.is_active,
    )


@router.post("/tasks/toggle", response_model=StudyPlanItem)
def toggle_planner_task(
    payload: PlannerTaskToggleRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Toggle completion status of a specific daily slot and recalculate adherence."""
    plan = (
        db.query(StudyPlan)
        .filter(StudyPlan.user_id == current_user.id, StudyPlan.is_active == True)
        .order_by(StudyPlan.created_at.desc())
        .first()
    )
    if not plan:
        raise HTTPException(status_code=404, detail="No active study plan found")

    sched = dict(plan.schedule_data or {})
    weekly = list(sched.get("weekly_schedule", []))
    if payload.day_index < 0 or payload.day_index >= len(weekly):
        raise HTTPException(status_code=400, detail="Invalid day_index")

    day_obj = dict(weekly[payload.day_index])
    slots = list(day_obj.get("slots", []))
    if payload.slot_index < 0 or payload.slot_index >= len(slots):
        raise HTTPException(status_code=400, detail="Invalid slot_index")

    slot_obj = dict(slots[payload.slot_index])
    slot_obj["completed"] = not bool(slot_obj.get("completed", False))
    slots[payload.slot_index] = slot_obj
    day_obj["slots"] = slots
    weekly[payload.day_index] = day_obj
    sched["weekly_schedule"] = weekly
    sched["adherence_percentage"] = _calculate_adherence(weekly)

    plan.schedule_data = sched
    db.commit()
    db.refresh(plan)

    return StudyPlanItem(
        id=plan.id,
        target_exam=plan.target_exam,
        target_date=plan.target_date,
        daily_hours=plan.daily_hours,
        schedule=_enrich_schedule_metadata(plan),
        is_active=plan.is_active,
    )


@router.post("/rebalance", response_model=StudyPlanItem)
def rebalance_from_performance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Auto-rebalance the active study plan using real student analytics & unresolved mistakes."""
    current_plan = (
        db.query(StudyPlan)
        .filter(StudyPlan.user_id == current_user.id, StudyPlan.is_active == True)
        .order_by(StudyPlan.created_at.desc())
        .first()
    )
    daily_hours = current_plan.daily_hours if current_plan else 4.0
    target_exam = current_plan.target_exam if current_plan else "TNPSC Group 4"
    target_date = current_plan.target_date if current_plan else None

    stats = AnalyticsService.get_student_dashboard_stats(db, current_user.id)
    subject_acc = stats.get("subject_accuracy", [])
    strong = [s["subject"] for s in subject_acc if s.get("total_attempted", 0) > 0 and s.get("accuracy", 0) >= 75.0]
    weak = [s["subject"] for s in subject_acc if s.get("total_attempted", 0) > 0 and s.get("accuracy", 100) < 65.0]

    unresolved = (
        db.query(WrongAnswerEntry)
        .filter(WrongAnswerEntry.user_id == current_user.id, WrongAnswerEntry.is_resolved == False)
        .count()
    )

    db.query(StudyPlan).filter(StudyPlan.user_id == current_user.id).update({"is_active": False})

    schedule = generate_tnpsc_schedule(
        daily_hours=daily_hours,
        strong=strong or ["General Tamil"],
        weak=weak or ["Indian Polity", "Aptitude"],
        target_exam=target_exam,
        target_date=target_date,
        prep_level=current_user.preparation_level or "beginner",
        unresolved_mistakes_count=unresolved,
    )
    new_plan = StudyPlan(
        user_id=current_user.id,
        target_exam=target_exam,
        target_date=target_date,
        daily_hours=daily_hours,
        schedule_data=schedule,
        is_active=True,
    )
    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)

    return StudyPlanItem(
        id=new_plan.id,
        target_exam=new_plan.target_exam,
        target_date=new_plan.target_date,
        daily_hours=new_plan.daily_hours,
        schedule=new_plan.schedule_data,
        is_active=new_plan.is_active,
    )
