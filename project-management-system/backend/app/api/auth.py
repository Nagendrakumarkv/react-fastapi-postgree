import os

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, RefreshSession
from app.auth_schemas import (
    RegisterRequest,
    LoginRequest,
    UserResponse,
    AuthResponse,
    RefreshResponse,
)
from app.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    hash_refresh_token,
    REFRESH_TOKEN_DAYS,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

FRONTEND_ORIGIN = os.environ["FRONTEND_ORIGIN"]
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"

REFRESH_COOKIE_NAME = "pms_refresh_token"


def set_refresh_cookie(response: Response, token: str):
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/api/v1/auth",
        max_age=REFRESH_TOKEN_DAYS * 24 * 60 * 60,
    )


def create_refresh_session(db: Session, user: User) -> str:
    token = create_refresh_token()

    session = RefreshSession(
        user_id=user.id,
        token_hash=hash_refresh_token(token),
        expires_at=datetime.now(timezone.utc)
        + timedelta(days=REFRESH_TOKEN_DAYS),
    )

    db.add(session)
    db.commit()

    return token


def verify_request_origin(request: Request):
    origin = request.headers.get("origin")

    if origin != FRONTEND_ORIGIN:
        raise HTTPException(
            status_code=403,
            detail="Invalid request origin",
        )


@router.post("/register", response_model=UserResponse, status_code=201)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db),
):
    existing_user = db.scalar(
        select(User).where(User.email == data.email.lower())
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered",
        )

    user = User(
        name=data.name,
        email=data.email.lower(),
        password_hash=hash_password(data.password),
        role="Member",
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


@router.post("/login", response_model=AuthResponse)
def login(
    data: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    user = db.scalar(
        select(User).where(User.email == data.email.lower())
    )

    if (
        not user
        or not verify_password(data.password, user.password_hash)
        or not user.is_active
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    access_token = create_access_token(user.id, user.role)
    refresh_token = create_refresh_session(db, user)

    set_refresh_cookie(response, refresh_token)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@router.post("/refresh", response_model=RefreshResponse)
def refresh(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    verify_request_origin(request)

    token = request.cookies.get(REFRESH_COOKIE_NAME)

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Refresh token missing",
        )

    session = db.scalar(
        select(RefreshSession).where(
            RefreshSession.token_hash == hash_refresh_token(token)
        )
    )

    now = datetime.now(timezone.utc)

    if not session or session.revoked_at is not None:
        raise HTTPException(
            status_code=401,
            detail="Invalid refresh session",
        )

    expires_at = session.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= now:
        session.revoked_at = now
        db.commit()

        raise HTTPException(
            status_code=401,
            detail="Refresh session expired",
        )

    user = db.get(User, session.user_id)

    if not user or not user.is_active:
        session.revoked_at = now
        db.commit()

        raise HTTPException(
            status_code=401,
            detail="User is unavailable",
        )

    # Rotate the refresh token.
    session.revoked_at = now

    new_token = create_refresh_token()

    new_session = RefreshSession(
        user_id=user.id,
        token_hash=hash_refresh_token(new_token),
        expires_at=now + timedelta(days=REFRESH_TOKEN_DAYS),
    )

    db.add(new_session)
    db.commit()

    set_refresh_cookie(response, new_token)

    return {
        "access_token": create_access_token(user.id, user.role),
        "token_type": "bearer",
        "user": user,
    }


@router.post("/logout", status_code=204)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    verify_request_origin(request)

    token = request.cookies.get(REFRESH_COOKIE_NAME)

    if token:
        session = db.scalar(
            select(RefreshSession).where(
                RefreshSession.token_hash == hash_refresh_token(token)
            )
        )

        if session and session.revoked_at is None:
            session.revoked_at = datetime.now(timezone.utc)
            db.commit()

    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/api/v1/auth",
    )

    return None