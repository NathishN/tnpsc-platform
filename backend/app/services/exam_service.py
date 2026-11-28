from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
import random
from app.models.models import (
    MockTest, MockTestQuestion, Question, TestAttempt, StudentResponse,
    Subject, User, RevisionSchedule, WrongAnswerEntry
)
from app.schemas.schemas import SubmitExamRequest, SaveResponseItem, CustomMockGenerateRequest
from app.services.wrong_answer_service import WrongAnswerService

# Grace window (seconds) allowed on submission for client auto-submit network latency
SUBMISSION_GRACE_SECONDS = 60
VALID_OPTIONS = {"A", "B", "C", "D", "E"}


class ExamError(Exception):
    """Base domain error for examination engine."""
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class AttemptNotFoundError(ExamError):
    def __init__(self, message: str = "Examination attempt not found"):
        super().__init__(message, status_code=404)


class AttemptConflictError(ExamError):
    def __init__(self, message: str):
        super().__init__(message, status_code=409)


def _utc_now_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _normalize_option(opt: Optional[str]) -> Optional[str]:
    if opt is None or opt == "":
        return None
    cleaned = opt.strip().upper()
    if cleaned not in VALID_OPTIONS:
        raise ExamError(f"Invalid option '{opt}'. Must be one of A, B, C, D, E.", status_code=400)
    return cleaned


class ExamEngineService:
    @staticmethod
    def _elapsed_seconds(attempt: TestAttempt, now: Optional[datetime] = None) -> int:
        now = now or _utc_now_naive()
        started = attempt.started_at or now
        return max(0, int((now - started).total_seconds()))

    @staticmethod
    def _is_expired(attempt: TestAttempt, grace_seconds: int = 0, now: Optional[datetime] = None) -> bool:
        allowed_seconds = max(60, (attempt.duration_allowed_minutes or 180) * 60)
        return ExamEngineService._elapsed_seconds(attempt, now) > (allowed_seconds + grace_seconds)

    @staticmethod
    def start_mock_test(db: Session, user_id: str, mock_test_id: str) -> TestAttempt:
        mock_test = db.query(MockTest).filter(MockTest.id == mock_test_id).first()
        if not mock_test:
            raise AttemptNotFoundError("Mock examination not found")

        mock_questions = (
            db.query(MockTestQuestion)
            .filter(MockTestQuestion.mock_test_id == mock_test_id)
            .order_by(MockTestQuestion.order.asc())
            .all()
        )
        total_questions = len(mock_questions)
        if total_questions == 0:
            raise ExamError("Mock examination has no configured questions.", status_code=400)

        marks_per_q = mock_test.marks_per_question or 1.5
        total_marks = mock_test.total_marks or (total_questions * marks_per_q)

        attempt = TestAttempt(
            user_id=user_id,
            mock_test_id=mock_test_id,
            test_type="mock",
            title=mock_test.title_en,
            status="in_progress",
            started_at=_utc_now_naive(),
            duration_allowed_minutes=mock_test.duration_minutes,
            total_questions=total_questions,
            total_marks=total_marks,
        )
        db.add(attempt)
        db.flush()

        for mq in mock_questions:
            db.add(StudentResponse(
                attempt_id=attempt.id,
                question_id=mq.question_id,
                status="not_visited",
                selected_option=None,
                is_correct=None,
                time_spent_seconds=0,
            ))

        db.commit()
        db.refresh(attempt)
        return attempt

    @staticmethod
    def generate_custom_mock_test(
        db: Session,
        user_id: str,
        config: CustomMockGenerateRequest,
    ) -> TestAttempt:
        mode = (config.test_mode or "custom_mock").strip().lower()
        q_query = db.query(Question).filter(Question.is_verified == True)

        if mode == "pyq":
            q_query = q_query.filter(Question.question_source == "official_pyq")
            if config.exam_year:
                q_query = q_query.filter(Question.exam_year == config.exam_year)
        elif mode == "weak_area":
            wrong_ids = [
                e.question_id
                for e in db.query(WrongAnswerEntry)
                .filter(WrongAnswerEntry.user_id == user_id, WrongAnswerEntry.is_resolved == False)
                .all()
            ]
            if wrong_ids:
                q_query = q_query.filter(Question.id.in_(wrong_ids))
        elif mode == "revision":
            rev_ids = [
                r.item_id
                for r in db.query(RevisionSchedule)
                .filter(
                    RevisionSchedule.user_id == user_id,
                    RevisionSchedule.item_type == "question",
                    RevisionSchedule.is_active == True,
                )
                .all()
            ]
            if rev_ids:
                q_query = q_query.filter(Question.id.in_(rev_ids))

        if config.subject_ids:
            q_query = q_query.filter(Question.subject_id.in_(config.subject_ids))
        if config.chapter_ids:
            q_query = q_query.filter(Question.chapter_id.in_(config.chapter_ids))
        if config.topic_ids:
            q_query = q_query.filter(Question.topic_id.in_(config.topic_ids))
        if config.difficulty and config.difficulty != "all":
            q_query = q_query.filter(Question.difficulty == config.difficulty)

        all_matching = q_query.all()
        if not all_matching:
            all_matching = db.query(Question).filter(Question.is_verified == True).all()

        random.shuffle(all_matching)
        selected_questions = all_matching[:config.total_questions]
        actual_count = len(selected_questions)
        if actual_count == 0:
            raise ExamError("No verified questions available for custom mock test.", status_code=400)

        marks_per_q = config.marks_per_question or 1.5
        neg_mark = config.negative_marking or 0.0
        total_marks = round(actual_count * marks_per_q, 2)
        mode_labels = {
            "full_length": "Full-Length Mock Test",
            "subject": "Subject-wise Mock Test",
            "chapter": "Chapter-wise Mock Test",
            "topic": "Topic-wise Mock Test",
            "pyq": f"Previous Year Mock ({config.exam_year or 'All Years'})",
            "daily": "Daily Practice Test",
            "weak_area": "Weak-Area Mastery Test",
            "revision": "Smart Revision Test",
            "speed": "Timed Speed Test",
        }
        label = mode_labels.get(mode, "Custom Mock Test")

        attempt = TestAttempt(
            user_id=user_id,
            test_type=mode if mode in mode_labels else "custom_mock",
            title=f"{label} ({actual_count} Questions - {config.duration_minutes} Mins)",
            status="in_progress",
            started_at=_utc_now_naive(),
            duration_allowed_minutes=config.duration_minutes,
            total_questions=actual_count,
            total_marks=total_marks,
            marks_per_question=marks_per_q,
            negative_marking=neg_mark,
        )
        db.add(attempt)
        db.flush()

        for q in selected_questions:
            db.add(StudentResponse(
                attempt_id=attempt.id,
                question_id=q.id,
                status="not_visited",
                selected_option=None,
                is_correct=None,
                time_spent_seconds=0,
            ))

        db.commit()
        db.refresh(attempt)
        return attempt

    @staticmethod
    def save_response(
        db: Session,
        attempt_id: str,
        user_id: str,
        item: SaveResponseItem,
    ) -> StudentResponse:
        attempt = db.query(TestAttempt).filter(
            TestAttempt.id == attempt_id,
            TestAttempt.user_id == user_id,
        ).first()
        if not attempt:
            raise AttemptNotFoundError("Examination attempt not found")

        if attempt.status != "in_progress":
            raise AttemptConflictError(f"Cannot modify responses for attempt in '{attempt.status}' state.")

        if ExamEngineService._is_expired(attempt, grace_seconds=0):
            attempt.status = "expired"
            db.commit()
            raise AttemptConflictError("Examination duration has expired. Responses can no longer be saved.")

        # Enforce authoritative question set: only pre-initialized responses may be updated
        resp = db.query(StudentResponse).filter(
            StudentResponse.attempt_id == attempt_id,
            StudentResponse.question_id == item.question_id,
        ).first()
        if not resp:
            raise ExamError("Question does not belong to this examination attempt.", status_code=400)

        normalized_opt = _normalize_option(item.selected_option)
        resp.selected_option = normalized_opt
        resp.is_marked_for_review = item.is_marked_for_review
        resp.time_spent_seconds = max(0, min(item.time_spent_seconds, (attempt.duration_allowed_minutes or 180) * 60))

        if normalized_opt and item.is_marked_for_review:
            resp.status = "answered_and_marked"
        elif normalized_opt:
            resp.status = "answered"
        elif item.is_marked_for_review:
            resp.status = "marked_for_review"
        else:
            resp.status = "not_answered"

        db.commit()
        db.refresh(resp)
        return resp

    @staticmethod
    def evaluate_and_submit_exam(
        db: Session,
        attempt_id: str,
        user_id: str,
        submit_data: SubmitExamRequest,
    ) -> TestAttempt:
        attempt = db.query(TestAttempt).filter(
            TestAttempt.id == attempt_id,
            TestAttempt.user_id == user_id,
        ).first()
        if not attempt:
            raise AttemptNotFoundError("Examination attempt not found")

        if attempt.status == "completed":
            raise AttemptConflictError("Examination attempt has already been submitted and evaluated.")
        if attempt.status == "abandoned":
            raise AttemptConflictError("Examination attempt was abandoned and cannot be submitted.")

        now = _utc_now_naive()
        if attempt.status == "expired" or ExamEngineService._is_expired(
            attempt, grace_seconds=SUBMISSION_GRACE_SECONDS, now=now
        ):
            attempt.status = "expired"
            db.commit()
            raise AttemptConflictError("Examination duration has expired; late submission rejected.")

        marks_per_q = attempt.marks_per_question if attempt.marks_per_question is not None else 1.5
        negative_marks = attempt.negative_marking if attempt.negative_marking is not None else 0.0
        pass_marks = round(0.30 * (attempt.total_questions or 1) * marks_per_q, 2) if not attempt.mock_test_id else 90.0
        authoritative_total_questions: Optional[int] = None

        if attempt.mock_test_id:
            mock_test = db.query(MockTest).filter(MockTest.id == attempt.mock_test_id).first()
            if mock_test:
                marks_per_q = mock_test.marks_per_question if mock_test.marks_per_question is not None else 1.5
                negative_marks = mock_test.negative_marking if mock_test.negative_marking is not None else 0.0
                pass_marks = mock_test.pass_marks if mock_test.pass_marks is not None else 90.0
            authoritative_total_questions = (
                db.query(MockTestQuestion)
                .filter(MockTestQuestion.mock_test_id == attempt.mock_test_id)
                .count()
            )

        # Fetch authoritative pre-initialized responses for this attempt
        existing_responses = (
            db.query(StudentResponse)
            .filter(StudentResponse.attempt_id == attempt_id)
            .all()
        )
        resp_map = {r.question_id: r for r in existing_responses}

        # Apply submitted responses strictly to questions belonging to this attempt
        max_allowed_seconds = max(60, (attempt.duration_allowed_minutes or 180) * 60)
        for r_item in submit_data.responses:
            resp = resp_map.get(r_item.question_id)
            if not resp:
                raise ExamError(
                    f"Question '{r_item.question_id}' does not belong to this examination attempt.",
                    status_code=400,
                )
            normalized_opt = _normalize_option(r_item.selected_option)
            resp.selected_option = normalized_opt
            resp.is_marked_for_review = r_item.is_marked_for_review
            resp.time_spent_seconds = max(0, min(r_item.time_spent_seconds, max_allowed_seconds))

            if normalized_opt and r_item.is_marked_for_review:
                resp.status = "answered_and_marked"
            elif normalized_opt:
                resp.status = "answered"
            elif r_item.is_marked_for_review:
                resp.status = "marked_for_review"
            else:
                resp.status = "not_answered"

        db.flush()

        # Server-side evaluation strictly against DB questions
        attempted_cnt = 0
        correct_cnt = 0
        incorrect_cnt = 0  # Strictly genuinely wrong A/B/C/D answers
        option_e_cnt = 0   # Option E ("Answer not known") — NO negative marking
        unattempted_cnt = 0

        tamil_total_questions = 0
        tamil_correct_cnt = 0
        tamil_raw_score = 0.0

        subject_stats: Dict[str, Dict[str, Any]] = {}

        for resp in existing_responses:
            question = db.query(Question).filter(Question.id == resp.question_id).first()
            if not question:
                continue

            sub_id = question.subject_id or "General"
            sub_title_en = "General Studies"
            sub_title_ta = "பொது அறிவு"
            is_tamil_q = False

            if question.subject:
                sub_title_en = question.subject.title_en
                sub_title_ta = question.subject.title_ta
                if (
                    question.subject.category == "tamil_eligibility"
                    or "tamil" in question.subject.code.lower()
                    or "tamil" in question.subject.title_en.lower()
                ):
                    is_tamil_q = True
            elif question.subject_id and "tamil" in question.subject_id.lower():
                is_tamil_q = True

            if is_tamil_q:
                tamil_total_questions += 1

            if sub_id not in subject_stats:
                subject_stats[sub_id] = {
                    "title_en": sub_title_en,
                    "title_ta": sub_title_ta,
                    "total": 0,
                    "correct": 0,
                    "incorrect": 0,
                    "option_e": 0,
                    "unattempted": 0,
                    "score": 0.0,
                }

            subject_stats[sub_id]["total"] += 1

            if resp.selected_option:
                attempted_cnt += 1
                sel_clean = resp.selected_option.strip().upper()
                corr_clean = question.correct_option.strip().upper()

                if sel_clean == "E":
                    # Official TNPSC Option E: Answer not known -> 0 marks, 0 negative penalty
                    option_e_cnt += 1
                    resp.is_correct = False
                    subject_stats[sub_id]["option_e"] += 1
                elif sel_clean == corr_clean:
                    resp.is_correct = True
                    correct_cnt += 1
                    subject_stats[sub_id]["correct"] += 1
                    subject_stats[sub_id]["score"] += marks_per_q
                    if is_tamil_q:
                        tamil_correct_cnt += 1
                        tamil_raw_score += marks_per_q
                else:
                    # Genuinely incorrect answer -> negative marking applies if configured
                    resp.is_correct = False
                    incorrect_cnt += 1
                    subject_stats[sub_id]["incorrect"] += 1
                    subject_stats[sub_id]["score"] -= negative_marks
                    if is_tamil_q:
                        tamil_raw_score -= negative_marks
                    WrongAnswerService.record_wrong_answer(
                        db,
                        user_id=user_id,
                        question=question,
                        selected_option=sel_clean,
                        source_type=attempt.test_type or "mock",
                        source_attempt_id=attempt.id,
                    )
            else:
                resp.is_correct = False
                unattempted_cnt += 1
                subject_stats[sub_id]["unattempted"] += 1

        # Authoritative question count from exam definition (fallback to initialized response count)
        total_questions = authoritative_total_questions or attempt.total_questions or len(existing_responses)
        if total_questions > len(existing_responses):
            unattempted_cnt += (total_questions - len(existing_responses))

        # Negative marking applies ONLY to genuinely incorrect answers
        raw_score = (correct_cnt * marks_per_q) - (incorrect_cnt * negative_marks)
        final_score = max(0.0, raw_score)
        part_a_tamil_score = max(0.0, tamil_raw_score)
        accuracy = (correct_cnt / attempted_cnt * 100.0) if attempted_cnt > 0 else 0.0

        # Server-computed elapsed time (cannot be spoofed by client)
        server_elapsed = min(ExamEngineService._elapsed_seconds(attempt, now), max_allowed_seconds)

        # Official Qualifying Rule Check
        part_a_tamil_qualified = True
        is_overall_qualified = False
        evaluation_remarks = ""

        if tamil_total_questions > 0:
            tamil_max_marks = tamil_total_questions * marks_per_q
            tamil_pass_cutoff = round(0.40 * tamil_max_marks, 2)
            if part_a_tamil_score < tamil_pass_cutoff:
                part_a_tamil_qualified = False
                is_overall_qualified = False
                evaluation_remarks = (
                    f"Part A Tamil Eligibility criteria not met (Score: {part_a_tamil_score:.1f}/{tamil_max_marks:.1f}, "
                    f"required >= 40% [{tamil_pass_cutoff:.1f} marks]). As per official TNPSC Group 4 notification rules, "
                    f"Part B & C answers are not evaluated for merit ranking."
                )
            else:
                part_a_tamil_qualified = True
                is_overall_qualified = (final_score >= pass_marks)
                evaluation_remarks = (
                    f"Part A Tamil Eligibility Qualified ({part_a_tamil_score:.1f}/{tamil_max_marks:.1f} >= 40%). "
                    f"Overall Score: {final_score:.1f}/{total_questions * marks_per_q:.1f}. "
                    f"{'Qualified for TNPSC Merit Ranking!' if is_overall_qualified else 'Below overall qualifying mark.'}"
                )
        else:
            part_a_tamil_qualified = True
            is_overall_qualified = (final_score >= pass_marks)
            evaluation_remarks = f"Practice completed. Total Score: {final_score:.1f}/{total_questions * marks_per_q:.1f}."

        weak_topics = []
        strong_topics = []
        breakdown_list = []
        for _, s_data in subject_stats.items():
            tot = s_data["total"]
            corr = s_data["correct"]
            acc = (corr / tot * 100.0) if tot > 0 else 0.0
            s_data["accuracy"] = round(acc, 1)
            s_data["score"] = round(max(0.0, s_data["score"]), 2)
            breakdown_list.append(s_data)

            if acc < 60.0:
                weak_topics.append(s_data["title_en"])
            elif acc >= 75.0:
                strong_topics.append(s_data["title_en"])

        attempt.status = "completed"
        attempt.completed_at = now
        attempt.time_spent_seconds = server_elapsed
        attempt.total_questions = total_questions
        attempt.total_marks = round(total_questions * marks_per_q, 2)
        attempt.attempted_questions = attempted_cnt
        attempt.correct_answers = correct_cnt
        attempt.incorrect_answers = incorrect_cnt
        attempt.option_e_count = option_e_cnt
        attempt.unattempted = unattempted_cnt
        attempt.score = round(final_score, 2)
        attempt.accuracy_percentage = round(accuracy, 1)
        attempt.part_a_tamil_score = round(part_a_tamil_score, 2)
        attempt.part_a_tamil_qualified = part_a_tamil_qualified
        attempt.is_overall_qualified = is_overall_qualified
        attempt.evaluation_remarks = evaluation_remarks
        attempt.subject_performance_json = breakdown_list
        attempt.weak_topics_json = weak_topics
        attempt.strong_topics_json = strong_topics

        # Award Gamification XP once upon completion
        user = db.query(User).filter(User.id == user_id).first()
        if user and user.profile:
            xp_bonus = 200 + (50 if is_overall_qualified else 0)
            user.profile.xp_points = (user.profile.xp_points or 0) + xp_bonus
            user.profile.level = 1 + (user.profile.xp_points // 500)

        db.commit()
        db.refresh(attempt)
        return attempt
