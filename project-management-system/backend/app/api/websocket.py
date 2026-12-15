import jwt

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy import select

from app.database import SessionLocal
from app.models import User
from app.security import JWT_SECRET_KEY, JWT_ALGORITHM
from app.websocket_manager import manager

router = APIRouter(tags=["WebSockets"])


@router.websocket("/ws/notifications")
async def notification_websocket(websocket: WebSocket):
    await websocket.accept()

    user_id = None

    try:
        # The client must authenticate immediately after connecting.
        auth_message = await websocket.receive_json()

        if auth_message.get("type") != "authenticate":
            await websocket.close(
                code=1008,
                reason="Authentication required",
            )
            return

        token = auth_message.get("token")

        if not isinstance(token, str) or not token:
            await websocket.close(
                code=1008,
                reason="Invalid access token",
            )
            return

        try:
            payload = jwt.decode(
                token,
                JWT_SECRET_KEY,
                algorithms=[JWT_ALGORITHM],
            )

            if payload.get("type") != "access":
                raise ValueError("Invalid token type")

            user_id = payload.get("sub")

            if not user_id:
                raise ValueError("Missing subject")

        except (jwt.InvalidTokenError, ValueError):
            await websocket.close(
                code=1008,
                reason="Invalid or expired access token",
            )
            return

        # Verify that the user still exists and is active.
        with SessionLocal() as db:
            user = db.scalar(
                select(User).where(
                    User.id == user_id,
                    User.is_active.is_(True),
                )
            )

            if not user:
                await websocket.close(
                    code=1008,
                    reason="User is not active",
                )
                return

        await manager.connect(user_id, websocket)

        await websocket.send_json({
            "type": "connected",
            "message": "Notification connection established",
        })

        # Keep the connection alive until the client disconnects.
        while True:
            message = await websocket.receive_text()

            if message == "ping":
                await websocket.send_json({
                    "type": "pong",
                })

    except WebSocketDisconnect:
        pass

    finally:
        if user_id:
            manager.disconnect(user_id, websocket)