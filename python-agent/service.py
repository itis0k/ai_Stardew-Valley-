from __future__ import annotations

from chains import build_stage_chain_context
from chains import build_stage_chain
from schemas import StageRequest
from prompts import build_prompt_payload


def run_stage(request: StageRequest) -> dict:
    memory = [f"{request.stage} 阶段无历史记忆，使用默认推演。"]
    prompt_context = build_stage_chain_context(request, memory)
    payload = build_prompt_payload(request, memory)
    stage_chain = build_stage_chain()
    stage_output = stage_chain.invoke({"request": request.model_dump(), "memory": memory})
    results = stage_output["results"]

    return {
        "stage": request.stage,
        "worldTime": request.world.time.model_dump(),
        "timeline": [
            {
                "id": f"stage:{request.stage}",
                "title": f"{request.stage} 阶段",
                "summary": f"已推演 {len(results)} 名角色的阶段结果",
                "status": "completed",
            }
        ],
        "results": results,
        "memorySummary": payload["memory"][0] if payload["memory"] else prompt_context["memory"][0],
    }
