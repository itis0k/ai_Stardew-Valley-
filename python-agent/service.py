from __future__ import annotations

from chains import build_stage_chain
from schemas import StageRequest


def run_stage(request: StageRequest) -> dict:
    memory = [f"{request.stage} 阶段无历史记忆，使用默认推演。"]
    stage_chain = build_stage_chain()
    stage_output = stage_chain.invoke({"request": request.model_dump(), "memory": memory})

    return {
        "stage": stage_output["stage"],
        "worldTime": stage_output["worldTime"],
        "timeline": stage_output["timeline"],
        "results": stage_output["results"],
        "memorySummary": stage_output["memorySummary"],
    }
