from __future__ import annotations

from langchain_core.runnables import RunnableLambda

from schemas import StageRequest


def build_stage_chain_context(request: StageRequest, memory: list[str]) -> dict:
    return {
        "stage": request.stage,
        "world": request.world.model_dump(),
        "memory": memory,
    }


def build_stage_chain():
    def _make_context(input_payload: dict) -> dict:
        request = StageRequest.model_validate(input_payload["request"])
        memory = input_payload.get("memory") or [f"{request.stage} 阶段无历史记忆，使用默认推演。"]
        return {
            "request": request,
            "context": build_stage_chain_context(request, memory),
        }

    def _decide(input_payload: dict) -> dict:
        request: StageRequest = input_payload["request"]
        first_character = request.world.characters[0] if request.world.characters else None
        results: list[dict] = []

        if first_character is not None:
            relation = request.world.relations.get(
                f"player:{first_character['id']}",
                {"affection": 0, "trust": 0, "familiarity": 0},
            )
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
            "request": request,
            "memory": input_payload["context"]["memory"],
            "results": results,
        }

    return RunnableLambda(_make_context) | RunnableLambda(_decide)

