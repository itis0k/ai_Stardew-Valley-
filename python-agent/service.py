from __future__ import annotations

from chains import build_stage_chain_context
from schemas import StageRequest
from prompts import build_prompt_payload


def run_stage(request: StageRequest) -> dict:
    memory = [f"{request.stage} 阶段无历史记忆，使用默认推演。"]
    prompt_context = build_stage_chain_context(request, memory)
    payload = build_prompt_payload(request, memory)
    first_character = request.world.characters[0] if request.world.characters else None

    results: list[dict] = []
    if first_character is not None:
        relation = request.world.relations.get(f"player:{first_character['id']}", {"affection": 0, "trust": 0, "familiarity": 0})
        results.append(
            {
                "characterId": first_character["id"],
                "characterName": first_character["name"],
                "stage": request.stage,
                "action": {"kind": "talk", "target": "player"},
                "summary": f"{first_character['name']} 在 {request.stage} 选择和玩家交流。",
                "details": {
                    "role": first_character["role"],
                    "personality": first_character["personality"],
                    "location": "广场",
                    "relation": relation,
                },
            }
        )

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
        "memorySummary": prompt_context["memory"][0],
    }
