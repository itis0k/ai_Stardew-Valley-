from __future__ import annotations

from schemas import StageRequest


def build_stage_chain_context(request: StageRequest, memory: list[str]) -> dict:
    return {
        "stage": request.stage,
        "world": request.world.model_dump(),
        "memory": memory,
    }

