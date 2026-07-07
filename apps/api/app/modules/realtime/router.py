import asyncio
import json
from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse

from app.core.auth import CurrentUser, require_workspace_member
from app.demo_data import command_center_snapshot

router = APIRouter(tags=["realtime"])


@router.websocket("/ws/workspaces/{workspace_id}")
async def workspace_socket(websocket: WebSocket, workspace_id: str) -> None:
    await websocket.accept()
    try:
        await websocket.send_json(command_center_snapshot(workspace_id))
        while True:
            await asyncio.sleep(5)
            await websocket.send_json(command_center_snapshot(workspace_id))
    except WebSocketDisconnect:
        return


@router.get("/events/workspaces/{workspace_id}")
async def workspace_events(
    workspace_id: str,
    _: CurrentUser = Depends(require_workspace_member),
) -> StreamingResponse:
    async def event_stream() -> AsyncIterator[str]:
        for _ in range(3):
            yield f"event: snapshot\ndata: {json.dumps(command_center_snapshot(workspace_id))}\n\n"
            await asyncio.sleep(1)

    return StreamingResponse(event_stream(), media_type="text/event-stream")
