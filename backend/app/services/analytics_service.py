from datetime import datetime, timedelta, timezone
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.models import (
    User, UserProfile, TestAttempt, StudentResponse, Subject, Chapter,
    StudyProgress, Question, StudyPlan, WrongAnswerEntry, RevisionSchedule
)

class AnalyticsService:
    @staticmethod
    def get_student_dashboard_stats(db: Session, user_id: str) -> Dict[str, Any]:
        user = db.query(User).filter(User.id == user_id).first()
        profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
        streak = profile.study_streak_days if profile else 0

        # All completed attempts by this user
        completed_attempts = (
            db.query(TestAttempt)
            .filter(TestAttempt.user_id == user_id, TestAttempt.status == "completed")
            .order_by(TestAttempt.completed_at.desc())
            .all()
        )

        mock_tests_completed = len([a for a in completed_attempts if a.test_type == "mock"])
        total_questions_attempted = sum([a.attempted_questions or 0 for a in completed_attempts])
        total_correct = sum([a.correct_answers or 0 for a in completed_attempts])
        
        avg_accuracy = (
            round((total_correct / total_questions_attempted * 100.0), 1)
            if total_questions_attempted > 0 else 0.0
        )

        # Calculate syllabus completion
        total_chapters = db.query(Chapter).count() or 1
        completed_chapters = (
            db.query(StudyProgress)
            .filter(StudyProgress.user_id == user_id, StudyProgress.is_completed == True)
            .count()
        )
        prep_progress = min(100.0, round((completed_chapters / total_chapters) * 80.0 + (min(10, len(completed_attempts)) * 2.0), 1))
        if prep_progress == 0.0 and total_questions_attempted > 0:
            prep_progress = 18.5

        # Weekly Activity (Last 7 Days)
        weekly_activity = []
        today = datetime.now(timezone.utc).replace(tzinfo=None).date()
        days_map = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        for i in range(6, -1, -1):
            day_date = today - timedelta(days=i)
            day_name = days_map[day_date.weekday()]
            
            # Find attempts on that date
            day_attempts = [
                a for a in completed_attempts
                if a.completed_at and a.completed_at.date() == day_date
            ]
            q_count = sum([a.attempted_questions or 0 for a in day_attempts])
            c_count = sum([a.correct_answers or 0 for a in day_attempts])
            day_acc = round((c_count / q_count * 100.0), 1) if q_count > 0 else 0.0
            
            weekly_activity.append({
                "day": day_name,
                "questions": q_count,
                "accuracy": day_acc
            })

        # Subject Accuracy Breakdown
        subjects = db.query(Subject).all()
        subject_accuracy_map = {}
        for sub in subjects:
            subject_accuracy_map[sub.id] = {
                "name_en": sub.title_en,
                "name_ta": sub.title_ta,
                "attempted": 0,
                "correct": 0
            }

        all_responses = (
            db.query(StudentResponse)
            .join(TestAttempt, StudentResponse.attempt_id == TestAttempt.id)
            .filter(TestAttempt.user_id == user_id, StudentResponse.selected_option.isnot(None))
            .all()
        )

        for resp in all_responses:
            q = db.query(Question).filter(Question.id == resp.question_id).first()
            if q and q.subject_id and q.subject_id in subject_accuracy_map:
                subject_accuracy_map[q.subject_id]["attempted"] += 1
                if resp.is_correct:
                    subject_accuracy_map[q.subject_id]["correct"] += 1

        subject_accuracy_list = []
        weak_topics = []
        for s_id, s_data in subject_accuracy_map.items():
            att = s_data["attempted"]
            acc = round((s_data["correct"] / att * 100.0), 1) if att > 0 else 0.0
            subject_accuracy_list.append({
                "subject": s_data["name_en"],
                "subject_ta": s_data["name_ta"],
                "accuracy": acc,
                "total_attempted": att
            })
            if att > 0 and acc < 65.0:
                weak_topics.append({
                    "topic": s_data["name_en"],
                    "topic_ta": s_data["name_ta"],
                    "accuracy": acc,
                    "action": "Practice 25 MCQs & Review Notes"
                })

        # Score Trends (Recent 5 attempts)
        score_trends = []
        for a in completed_attempts[:5][::-1]:
            score_trends.append({
                "test_name": (a.title or "Mock Test")[:18],
                "score": a.score or 0.0,
                "accuracy": a.accuracy_percentage or 0.0,
                "date": a.completed_at.strftime("%b %d") if a.completed_at else ""
            })

        # Recent mock tests
        recent_tests = []
        for a in completed_attempts[:4]:
            recent_tests.append({
                "id": a.id,
                "title": a.title or "TNPSC Practice Test",
                "test_type": a.test_type,
                "score": a.score,
                "total_marks": a.total_marks or (a.total_questions * 1.5),
                "accuracy": a.accuracy_percentage,
                "date": a.completed_at.strftime("%d %b %Y, %I:%M %p") if a.completed_at else "",
                "time_spent_minutes": round(a.time_spent_seconds / 60, 1)
            })

        # Today's Study Plan tasks derived from active StudyPlan if present
        today_plan = []
        active_plan = (
            db.query(StudyPlan)
            .filter(StudyPlan.user_id == user_id, StudyPlan.is_active == True)
            .order_by(StudyPlan.created_at.desc())
            .first()
        )
        if active_plan and isinstance(active_plan.schedule_data, dict):
            weekly = active_plan.schedule_data.get("weekly_schedule", [])
            weekday_idx = today.weekday()  # 0=Mon .. 6=Sun
            if 0 <= weekday_idx < len(weekly):
                day_slots = weekly[weekday_idx].get("slots", [])
                for idx, slot in enumerate(day_slots):
                    today_plan.append({
                        "id": f"plan_{idx}",
                        "title": f"{slot.get('subject', '')}: {slot.get('topic', '')}",
                        "duration": slot.get("duration", "1 hr"),
                        "completed": bool(slot.get("completed", False)),
                        "category": slot.get("subject", "Study"),
                    })

        # Recommended topics derived strictly from real weak subjects or uncompleted chapters
        recommended_topics = []
        for wt in weak_topics[:3]:
            recommended_topics.append({
                "title": f"Strengthen {wt['topic']}",
                "subject": wt["topic"],
                "questions": 25,
                "priority": "High" if wt["accuracy"] < 50 else "Medium",
            })

        return {
            "preparation_progress_percentage": prep_progress,
            "questions_attempted": total_questions_attempted,
            "mock_tests_completed": mock_tests_completed,
            "average_accuracy": avg_accuracy,
            "study_streak_days": streak,
            "xp_points": profile.xp_points if profile else 100,
            "level": profile.level if profile else 1,
            "weekly_activity": weekly_activity,
            "subject_accuracy": subject_accuracy_list,
            "score_trends": score_trends,
            "weak_topics": weak_topics,
            "recommended_topics": recommended_topics,
            "recent_tests": recent_tests,
            "today_plan": today_plan
        }

    @staticmethod
    def get_advanced_student_analytics(db: Session, user_id: str) -> Dict[str, Any]:
        """
        Sprint 7 Advanced Student Analytics:
        Computes Exam Readiness Index (0-100), Subject-wise Time & Mastery Matrix,
        Syllabus Completion Projection, and Mistake & Revision Health strictly from real DB records.
        """
        base_stats = AnalyticsService.get_student_dashboard_stats(db, user_id)
        avg_accuracy = base_stats["average_accuracy"]
        mock_completed = base_stats["mock_tests_completed"]

        # 1. Syllabus stats
        subjects = db.query(Subject).order_by(Subject.order.asc()).all()
        chapters = db.query(Chapter).all()
        total_chapters = len(chapters) or 1

        progress_rows = (
            db.query(StudyProgress)
            .filter(StudyProgress.user_id == user_id)
            .all()
        )
        progress_by_chapter = {p.chapter_id: p for p in progress_rows if p.chapter_id}
        completed_chapters = sum(1 for c in chapters if progress_by_chapter.get(c.id) and progress_by_chapter[c.id].is_completed)
        syllabus_pct = round((completed_chapters / total_chapters) * 100.0, 1)

        # 2. Mistake & Revision Health
        wrong_rows = db.query(WrongAnswerEntry).filter(WrongAnswerEntry.user_id == user_id).all()
        unresolved_mistakes = sum(1 for w in wrong_rows if not w.is_resolved)
        resolved_mistakes = sum(1 for w in wrong_rows if w.is_resolved)
        repeated_mistakes = sum(1 for w in wrong_rows if not w.is_resolved and (w.mistake_count or 1) >= 2)

        now_dt = datetime.now(timezone.utc).replace(tzinfo=None)
        rev_rows = db.query(RevisionSchedule).filter(RevisionSchedule.user_id == user_id).all()
        due_revisions = sum(1 for r in rev_rows if r.next_revision_date and r.next_revision_date <= now_dt)
        mastered_revisions = sum(1 for r in rev_rows if (r.mastery_score or 0) >= 80.0)

        total_mistakes = unresolved_mistakes + resolved_mistakes
        if total_mistakes > 0:
            mistake_resolution_pct = round((resolved_mistakes / total_mistakes) * 100.0, 1)
        elif len(rev_rows) > 0:
            mistake_resolution_pct = round((mastered_revisions / len(rev_rows)) * 100.0, 1)
        else:
            mistake_resolution_pct = 0.0

        # 3. Exam Readiness Index (0-100 across 4 weighted pillars)
        mock_score_pct = min(100.0, round(mock_completed * 20.0, 1))  # 5 full mocks = 100% consistency
        readiness_score = round(
            (syllabus_pct * 0.30)
            + (avg_accuracy * 0.30)
            + (mock_score_pct * 0.20)
            + (mistake_resolution_pct * 0.20),
            1,
        )
        if readiness_score >= 80.0:
            readiness_band = "Top Ranker"
        elif readiness_score >= 60.0:
            readiness_band = "Exam Ready"
        elif readiness_score >= 30.0:
            readiness_band = "Building Momentum"
        else:
            readiness_band = "Beginner"

        pillars = [
            {"label": "Syllabus Completion", "score": syllabus_pct, "weight": 30, "detail": f"{completed_chapters}/{total_chapters} chapters completed"},
            {"label": "Accuracy Mastery", "score": avg_accuracy, "weight": 30, "detail": f"{avg_accuracy}% overall accuracy"},
            {"label": "Mock Consistency", "score": mock_score_pct, "weight": 20, "detail": f"{mock_completed} full mocks completed"},
            {"label": "Revision & Mistake Mastery", "score": mistake_resolution_pct, "weight": 20, "detail": f"{resolved_mistakes}/{total_mistakes} mistakes resolved"},
        ]

        # 4. Subject-wise Time & Mastery Matrix
        all_responses = (
            db.query(StudentResponse)
            .join(TestAttempt, StudentResponse.attempt_id == TestAttempt.id)
            .filter(TestAttempt.user_id == user_id, StudentResponse.selected_option.isnot(None))
            .all()
        )
        q_ids = {r.question_id for r in all_responses}
        questions_map = {}
        if q_ids:
            for q in db.query(Question).filter(Question.id.in_(q_ids)).all():
                questions_map[q.id] = q

        resp_by_subject: Dict[str, Dict[str, Any]] = {}
        for r in all_responses:
            q = questions_map.get(r.question_id)
            if not q or not q.subject_id:
                continue
            bucket = resp_by_subject.setdefault(q.subject_id, {"attempted": 0, "correct": 0, "time_sec": 0})
            bucket["attempted"] += 1
            if r.is_correct:
                bucket["correct"] += 1
            bucket["time_sec"] += (r.time_spent_seconds or 0)

        chapters_by_subject: Dict[str, List[Chapter]] = {}
        for c in chapters:
            chapters_by_subject.setdefault(c.subject_id, []).append(c)

        subject_matrix = []
        for sub in subjects:
            sub_chaps = chapters_by_subject.get(sub.id, [])
            sub_done = sum(1 for c in sub_chaps if progress_by_chapter.get(c.id) and progress_by_chapter[c.id].is_completed)
            sub_time_sec = sum(
                (progress_by_chapter[c.id].time_spent_seconds or 0)
                for c in sub_chaps if c.id in progress_by_chapter
            )
            # Also count subject-level progress entries without chapter_id
            for p in progress_rows:
                if p.subject_id == sub.id and not p.chapter_id:
                    sub_time_sec += (p.time_spent_seconds or 0)

            rb = resp_by_subject.get(sub.id, {"attempted": 0, "correct": 0, "time_sec": 0})
            att = rb["attempted"]
            acc = round((rb["correct"] / att) * 100.0, 1) if att > 0 else 0.0
            avg_sec = round(rb["time_sec"] / att, 1) if att > 0 else 0.0

            subject_matrix.append({
                "subject_id": sub.id,
                "subject_en": sub.title_en,
                "subject_ta": sub.title_ta,
                "study_time_minutes": round((sub_time_sec + rb["time_sec"]) / 60),
                "chapters_completed": sub_done,
                "total_chapters": len(sub_chaps),
                "questions_attempted": att,
                "accuracy": acc,
                "avg_seconds_per_question": avg_sec,
            })

        # 5. Syllabus Completion Projection
        remaining_chapters = max(0, len(chapters) - completed_chapters)
        active_plan = (
            db.query(StudyPlan)
            .filter(StudyPlan.user_id == user_id, StudyPlan.is_active == True)
            .order_by(StudyPlan.created_at.desc())
            .first()
        )
        daily_hours = active_plan.daily_hours if active_plan else 4.0
        # Realistic pace: ~2 hours study per chapter -> chapters_per_day = daily_hours / 2.0
        chapters_per_day = max(0.5, daily_hours / 2.0)
        estimated_days = int((remaining_chapters / chapters_per_day) + 0.99) if remaining_chapters > 0 else 0
        projected_date = (datetime.now(timezone.utc).date() + timedelta(days=estimated_days)).isoformat()

        return {
            "readiness_score": readiness_score,
            "readiness_band": readiness_band,
            "pillars": pillars,
            "subject_matrix": subject_matrix,
            "syllabus_projection": {
                "total_chapters": len(chapters),
                "completed_chapters": completed_chapters,
                "remaining_chapters": remaining_chapters,
                "completion_percentage": syllabus_pct,
                "daily_hours_assumed": daily_hours,
                "estimated_days_to_complete": estimated_days,
                "projected_completion_date": projected_date,
            },
            "mistake_health": {
                "unresolved_mistakes": unresolved_mistakes,
                "resolved_mistakes": resolved_mistakes,
                "repeated_mistakes": repeated_mistakes,
                "due_revisions": due_revisions,
                "mastered_revisions": mastered_revisions,
            },
        }
