import hashlib
import logging
import secrets
from datetime import datetime, timezone, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import (
    verify_password, get_password_hash, needs_rehash,
    create_access_token, create_refresh_token, decode_refresh_token,
)
from app.core.config import settings
from app.core.rate_limit import failed_login_tracker, auth_request_limiter
from app.models.models import User, UserProfile, RefreshToken, PasswordResetToken, AuditLog
from app.schemas.schemas import (
    UserRegister, UserLogin, Token, UserResponse, ProfileUpdate,
    UserProfileData, RefreshTokenRequest, LogoutRequest,
    ChangePasswordRequest, PasswordResetRequest, PasswordResetConfirmRequest,
)
from app.api.deps import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()


def _utc_now_naive() -> datetime:
    """Naive UTC datetime for consistent SQLite/PostgreSQL DateTime column comparison."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()[:50]
    return (request.client.host if request.client else "unknown")[:50]


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def build_user_response(user: User) -> UserResponse:
    profile_data = None
    if user.profile:
        profile_data = UserProfileData(
            target_exam=user.profile.target_exam or "TNPSC Group 4",
            target_date=user.profile.target_date,
            daily_study_hours=user.profile.daily_study_hours or 4.0,
            strong_subjects=user.profile.strong_subjects or [],
            weak_subjects=user.profile.weak_subjects or [],
            study_streak_days=user.profile.study_streak_days or 1,
            xp_points=user.profile.xp_points or 100,
            level=user.profile.level or 1,
            last_active_date=user.profile.last_active_date,
        )
    return UserResponse(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        mobile=user.mobile,
        role=user.role,
        preferred_language=user.preferred_language,
        preparation_level=user.preparation_level,
        profile=profile_data,
    )


def issue_token_pair(db: Session, user: User) -> Token:
    access_token = create_access_token(user.id, role=user.role)
    raw_refresh = create_refresh_token(user.id)

    rf_record = RefreshToken(
        user_id=user.id,
        token_hash=hash_token(raw_refresh),
        expires_at=_utc_now_naive() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        is_revoked=False,
    )
    db.add(rf_record)
    db.commit()

    return Token(
        access_token=access_token,
        refresh_token=raw_refresh,
        token_type="bearer",
        user=build_user_response(user),
    )


def _enforce_auth_rate_limit(request: Request, action: str) -> None:
    ip = _client_ip(request)
    allowed, retry_after = auth_request_limiter.check_and_record(
        f"{action}:{ip}",
        settings.AUTH_RATE_LIMIT_MAX_REQUESTS,
        settings.AUTH_RATE_LIMIT_WINDOW_SECONDS,
    )
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many authentication requests. Please try again shortly.",
            headers={"Retry-After": str(retry_after)},
        )


def _authenticate_credentials(
    request: Request,
    credentials: UserLogin,
    db: Session,
    required_roles: Optional[set[str]] = None,
) -> Token:
    ip = _client_ip(request)
    email_clean = credentials.email.lower().strip()
    lockout_key = f"login:{email_clean}:{ip}"

    blocked, retry_after = failed_login_tracker.is_blocked(
        lockout_key,
        settings.LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
        settings.LOGIN_RATE_LIMIT_WINDOW_SECONDS,
    )
    if blocked:
        db.add(AuditLog(
            user_id=None,
            action="LOGIN_RATE_LIMITED",
            entity_type="user",
            details={"email": email_clean, "retry_after_seconds": retry_after},
            ip_address=ip,
        ))
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed login attempts. Account temporarily locked; please try again later.",
            headers={"Retry-After": str(retry_after)},
        )

    user = db.query(User).filter(User.email == email_clean).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        attempts = failed_login_tracker.record(lockout_key, settings.LOGIN_RATE_LIMIT_WINDOW_SECONDS)
        db.add(AuditLog(
            user_id=user.id if user else None,
            action="LOGIN_FAILED",
            entity_type="user",
            entity_id=user.id if user else None,
            details={"email": email_clean, "failed_attempts_in_window": attempts},
            ip_address=ip,
        ))
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password credentials.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated. Please contact administrator.",
        )

    if required_roles is not None and (user.role or "").lower() not in required_roles:
        db.add(AuditLog(
            user_id=user.id,
            action="ADMIN_LOGIN_DENIED",
            entity_type="user",
            entity_id=user.id,
            details={"email": email_clean, "role": user.role},
            ip_address=ip,
        ))
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator credentials are required for this portal.",
        )

    # Clear failed attempts on successful authentication
    failed_login_tracker.clear_key(lockout_key)

    # Transparently migrate legacy PBKDF2/Bcrypt hashes to Argon2id
    if needs_rehash(user.hashed_password):
        user.hashed_password = get_password_hash(credentials.password)
        logger.info("Upgraded password hash to Argon2id for user_id=%s", user.id)

    now = _utc_now_naive()
    if user.profile:
        user.profile.last_active_date = now

    db.add(AuditLog(
        user_id=user.id,
        action="ADMIN_LOGIN" if (user.role or "").lower() == "admin" else "USER_LOGIN",
        entity_type="user",
        entity_id=user.id,
        details={"login_time": now.isoformat(), "role": user.role},
        ip_address=ip,
    ))
    db.commit()

    return issue_token_pair(db, user)


@router.post("/register", response_model=Token)
def register(user_in: UserRegister, request: Request, db: Session = Depends(get_db)):
    _enforce_auth_rate_limit(request, "register")
    email_clean = user_in.email.lower().strip()
    existing = db.query(User).filter(User.email == email_clean).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    user = User(
        full_name=user_in.full_name.strip(),
        email=email_clean,
        mobile=user_in.mobile.strip() if user_in.mobile else None,
        hashed_password=get_password_hash(user_in.password),
        role="student",  # Self-registration is strictly student-only
        preferred_language=user_in.preferred_language or "ta",
        preparation_level=user_in.preparation_level or "beginner",
    )
    db.add(user)
    db.flush()

    profile = UserProfile(
        user_id=user.id,
        target_exam="TNPSC Group 4",
        daily_study_hours=4.0,
        study_streak_days=1,
        xp_points=150,
        level=1,
    )
    db.add(profile)

    db.add(AuditLog(
        user_id=user.id,
        action="USER_REGISTER",
        entity_type="user",
        entity_id=user.id,
        details={"email": user.email, "role": user.role},
        ip_address=_client_ip(request),
    ))
    db.commit()
    db.refresh(user)

    return issue_token_pair(db, user)


@router.post("/login", response_model=Token)
def login(credentials: UserLogin, request: Request, db: Session = Depends(get_db)):
    return _authenticate_credentials(request, credentials, db, required_roles=None)


@router.post("/admin/login", response_model=Token)
def admin_login(credentials: UserLogin, request: Request, db: Session = Depends(get_db)):
    """Dedicated administrator authentication endpoint."""
    return _authenticate_credentials(request, credentials, db, required_roles={"admin", "editor"})


@router.post("/refresh", response_model=Token)
def refresh_token(payload_in: RefreshTokenRequest, request: Request, db: Session = Depends(get_db)):
    raw_token = payload_in.refresh_token
    decoded = decode_refresh_token(raw_token)

    if not decoded:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token.",
        )

    user_id = decoded.get("sub")
    t_hash = hash_token(raw_token)

    token_rec = db.query(RefreshToken).filter(
        RefreshToken.token_hash == t_hash,
        RefreshToken.user_id == user_id,
    ).first()

    if not token_rec:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token not recognized.",
        )

    # Reuse detection: if an already-revoked refresh token is presented, revoke all user sessions
    if token_rec.is_revoked:
        db.query(RefreshToken).filter(
            RefreshToken.user_id == user_id,
            RefreshToken.is_revoked == False,
        ).update({"is_revoked": True})
        db.add(AuditLog(
            user_id=user_id,
            action="REFRESH_TOKEN_REUSE_DETECTED",
            entity_type="user",
            entity_id=user_id,
            details={"reason": "Revoked refresh token presented; all active refresh tokens revoked."},
            ip_address=_client_ip(request),
        ))
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token reuse detected. Please log in again.",
        )

    if token_rec.expires_at < _utc_now_naive():
        token_rec.is_revoked = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token expired.",
        )

    # Rotate refresh token
    token_rec.is_revoked = True
    db.commit()

    user = db.query(User).filter(User.id == user_id, User.is_active == True).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account not found.")

    return issue_token_pair(db, user)


@router.post("/logout")
def logout(
    request: Request,
    payload: Optional[LogoutRequest] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Revoke the provided refresh token (or all refresh tokens for the user)."""
    revoked_count = 0
    if payload and payload.revoke_all:
        revoked_count = (
            db.query(RefreshToken)
            .filter(RefreshToken.user_id == current_user.id, RefreshToken.is_revoked == False)
            .update({"is_revoked": True})
        )
    elif payload and payload.refresh_token:
        t_hash = hash_token(payload.refresh_token)
        rec = db.query(RefreshToken).filter(
            RefreshToken.user_id == current_user.id,
            RefreshToken.token_hash == t_hash,
        ).first()
        if rec and not rec.is_revoked:
            rec.is_revoked = True
            revoked_count = 1
    else:
        revoked_count = (
            db.query(RefreshToken)
            .filter(RefreshToken.user_id == current_user.id, RefreshToken.is_revoked == False)
            .update({"is_revoked": True})
        )

    db.add(AuditLog(
        user_id=current_user.id,
        action="USER_LOGOUT",
        entity_type="user",
        entity_id=current_user.id,
        details={"revoked_tokens": revoked_count},
        ip_address=_client_ip(request),
    ))
    db.commit()
    return {"status": "logged_out", "revoked_tokens": revoked_count}


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    if payload.current_password == payload.new_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from current password.",
        )

    current_user.hashed_password = get_password_hash(payload.new_password)
    # Revoke all existing refresh tokens on password change
    db.query(RefreshToken).filter(
        RefreshToken.user_id == current_user.id,
        RefreshToken.is_revoked == False,
    ).update({"is_revoked": True})

    db.add(AuditLog(
        user_id=current_user.id,
        action="PASSWORD_CHANGED",
        entity_type="user",
        entity_id=current_user.id,
        details={},
        ip_address=_client_ip(request),
    ))
    db.commit()
    return {"status": "password_updated"}


@router.post("/password-reset/request")
def request_password_reset(
    payload: PasswordResetRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    _enforce_auth_rate_limit(request, "password_reset")
    email_clean = payload.email.lower().strip()
    user = db.query(User).filter(User.email == email_clean, User.is_active == True).first()

    # Always return a generic message to prevent account enumeration
    response_body = {
        "message": "If an active account exists for that email, password reset instructions have been generated."
    }

    if user:
        # Invalidate previous unused reset tokens for this user
        db.query(PasswordResetToken).filter(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.is_used == False,
        ).update({"is_used": True})

        raw_token = secrets.token_urlsafe(32)
        reset_rec = PasswordResetToken(
            user_id=user.id,
            token_hash=hash_token(raw_token),
            expires_at=_utc_now_naive() + timedelta(minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES),
            is_used=False,
        )
        db.add(reset_rec)
        db.add(AuditLog(
            user_id=user.id,
            action="PASSWORD_RESET_REQUESTED",
            entity_type="user",
            entity_id=user.id,
            details={},
            ip_address=_client_ip(request),
        ))
        db.commit()
        logger.info("Password reset token generated for user_id=%s", user.id)

    return response_body


@router.post("/password-reset/confirm")
def confirm_password_reset(
    payload: PasswordResetConfirmRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    t_hash = hash_token(payload.token)
    reset_rec = db.query(PasswordResetToken).filter(
        PasswordResetToken.token_hash == t_hash,
        PasswordResetToken.is_used == False,
    ).first()

    if not reset_rec or reset_rec.expires_at < _utc_now_naive():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired password reset token.",
        )

    user = db.query(User).filter(User.id == reset_rec.user_id, User.is_active == True).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid reset request.")

    user.hashed_password = get_password_hash(payload.new_password)
    reset_rec.is_used = True

    # Revoke all active refresh tokens
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user.id,
        RefreshToken.is_revoked == False,
    ).update({"is_revoked": True})

    db.add(AuditLog(
        user_id=user.id,
        action="PASSWORD_RESET_COMPLETED",
        entity_type="user",
        entity_id=user.id,
        details={},
        ip_address=_client_ip(request),
    ))
    db.commit()
    return {"status": "password_reset_complete"}


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return build_user_response(current_user)


@router.put("/profile", response_model=UserResponse)
def update_profile(
    update_data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if update_data.full_name is not None:
        current_user.full_name = update_data.full_name.strip()
    if update_data.mobile is not None:
        current_user.mobile = update_data.mobile.strip()
    if update_data.preferred_language is not None:
        current_user.preferred_language = update_data.preferred_language
    if update_data.preparation_level is not None:
        current_user.preparation_level = update_data.preparation_level

    if current_user.profile:
        if update_data.daily_study_hours is not None:
            current_user.profile.daily_study_hours = update_data.daily_study_hours
        if update_data.target_date is not None:
            current_user.profile.target_date = update_data.target_date
        if update_data.target_exam is not None:
            current_user.profile.target_exam = update_data.target_exam

    db.commit()
    db.refresh(current_user)
    return build_user_response(current_user)


@router.post("/demo-login/{role}", response_model=Token)
def demo_login(role: str, request: Request, db: Session = Depends(get_db)):
    """
    Demo login is PERMANENTLY disabled for administrators and disabled in production.
    In development, student demo login is only permitted if ENABLE_DEMO_LOGIN=true.
    """
    if role.lower() != "student":
        db.add(AuditLog(
            user_id=None,
            action="BLOCKED_ADMIN_DEMO_LOGIN",
            entity_type="auth",
            details={"requested_role": role},
            ip_address=_client_ip(request),
        ))
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator demo login is disabled. Use /api/v1/auth/admin/login with valid credentials.",
        )

    if settings.is_production() or not settings.ENABLE_DEMO_LOGIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Demo login is disabled in this environment. Please sign in with your credentials.",
        )

    user = db.query(User).filter(User.role == "student", User.is_active == True).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active demo student found. Ensure database is seeded.",
        )
    return issue_token_pair(db, user)
