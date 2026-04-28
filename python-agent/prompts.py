from __future__ import annotations

from schemas import StageRequest


def build_prompt_payload(request: StageRequest, memory: list[str]) -> dict:
    return {
        "stage": request.stage,
        "world": request.world.model_dump(),
        "memory": memory,
    }

