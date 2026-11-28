from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.models import (
    User, UserProfile, Achievement, UserAchievement, TestAttempt
)
from app.schemas.schemas import (
    AchievementItem, LeaderboardEntry, GamificationOverview
)
from app.api.deps import get_current_user

router = APIRouter()

@router.get("/overview", response_model=GamificationOverview)
def get_gamification_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = current_user.profile
    xp = profile.xp_points if profile else 100
    level = profile.level if profile else 1
    streak = profile.study_streak_days if profile else 1

    next_level_xp = level * 500

    # Fetch user's unlocked achievements
    user_unlocked = db.query(UserAchievement).filter(UserAchievement.user_id == current_user.id).all()
    unlocked_map = {ua.achievement_id: ua.earned_at for ua in user_unlocked}

    # Fetch all achievements
    all_achievements = db.query(Achievement).all()
    badges = []
    for a in all_achievements:
        is_unlocked = a.id in unlocked_map
        badges.append(AchievementItem(
            id=a.id,
            code=a.code,
            title_en=a.title_en,
            title_ta=a.title_ta,
            description_en=a.description_en,
            description_ta=a.description_ta,
            badge_icon=a.badge_icon,
            category=a.category,
            xp_reward=a.xp_reward,
            is_unlocked=is_unlocked,
            earned_at=unlocked_map.get(a.id)
        ))

    # Fetch Leaderboard (Top 10 users by XP)
    leaderboard_profiles = (
        db.query(UserProfile)
        .order_by(UserProfile.xp_points.desc())
        .limit(10)
        .all()
    )
    leaderboard = []
    for rank, p in enumerate(leaderboard_profiles, start=1):
        u = p.user
        name = u.full_name if u else "Aspirant"
        # Calculate recent accuracy
        completed_atts = db.query(TestAttempt).filter(TestAttempt.user_id == p.user_id, TestAttempt.status == "completed").all()
        total_q = sum([a.attempted_questions or 0 for a in completed_atts])
        corr_q = sum([a.correct_answers or 0 for a in completed_atts])
        acc = round((corr_q / total_q * 100.0), 1) if total_q > 0 else 0.0

        leaderboard.append(LeaderboardEntry(
            rank=rank,
            student_name=name,
            xp_points=p.xp_points or 100,
            level=p.level or 1,
            study_streak_days=p.study_streak_days or 1,
            accuracy_percentage=acc
        ))

    return GamificationOverview(
        xp_points=xp,
        level=level,
        next_level_xp=next_level_xp,
        study_streak_days=streak,
        unlocked_badges_count=len(unlocked_map),
        total_badges_count=len(all_achievements),
        badges=badges,
        leaderboard_preview=leaderboard
    )

@router.get("/leaderboard", response_model=List[LeaderboardEntry])
def get_leaderboard(db: Session = Depends(get_db)):
    leaderboard_profiles = (
        db.query(UserProfile)
        .order_by(UserProfile.xp_points.desc())
        .limit(20)
        .all()
    )
    leaderboard = []
    for rank, p in enumerate(leaderboard_profiles, start=1):
        u = p.user
        name = u.full_name if u else "Aspirant"
        completed_atts = db.query(TestAttempt).filter(TestAttempt.user_id == p.user_id, TestAttempt.status == "completed").all()
        total_q = sum([a.attempted_questions or 0 for a in completed_atts])
        corr_q = sum([a.correct_answers or 0 for a in completed_atts])
        acc = round((corr_q / total_q * 100.0), 1) if total_q > 0 else 0.0

        leaderboard.append(LeaderboardEntry(
            rank=rank,
            student_name=name,
            xp_points=p.xp_points or 100,
            level=p.level or 1,
            study_streak_days=p.study_streak_days or 1,
            accuracy_percentage=acc
        ))
    return leaderboard
