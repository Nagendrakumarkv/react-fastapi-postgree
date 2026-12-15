from collections import defaultdict

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, set[WebSocket]] = defaultdict(set)

    async def connect(
        self,
        user_id: str,
        websocket: WebSocket,
    ):
        self.active_connections[user_id].add(websocket)

    def disconnect(
        self,
        user_id: str,
        websocket: WebSocket,
    ):
        connections = self.active_connections.get(user_id)

        if not connections:
            return

        connections.discard(websocket)

        if not connections:
            self.active_connections.pop(user_id, None)

    async def send_to_user(
        self,
        user_id: str,
        message: dict,
    ):
        connections = self.active_connections.get(user_id, set())

        disconnected = []

        for websocket in list(connections):
            try:
                await websocket.send_json(message)
            except Exception:
                disconnected.append(websocket)

        for websocket in disconnected:
            self.disconnect(user_id, websocket)


manager = ConnectionManager()