from __future__ import annotations

import json

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableLambda
from langchain_openai import ChatOpenAI

from schemas import StageRequest
from settings import ModelConfig, load_model_config


def build_stage_chain_context(request: StageRequest, memory: list[str]) -> dict:
    return {
        "stage": request.stage,
        "world": request.world.model_dump(),
        "memory": memory,
    }


def build_stage_prompt() -> ChatPromptTemplate:
    return ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "你是 AI 小镇的阶段推演引擎。请只输出 JSON，字段包含 stage, worldTime, timeline, results, memorySummary。",
            ),
            (
                "human",
                "阶段：{stage}\n世界：{world}\n记忆：{memory}\n请以 JSON 输出推演结果，不要输出额外解释。",
            ),
        ]
    )


def build_stage_model(config: ModelConfig):
    if config.provider != "deepseek":
        raise ValueError(f"Unsupported provider: {config.provider}")
    if not config.apiKey or config.apiKey == "DEEPSEEK_API_KEY":
        return None

    return ChatOpenAI(
        model=config.model,
        api_key=config.apiKey,
        base_url=config.baseUrl,
        temperature=config.temperature,
        streaming=config.stream,
    )


def _fallback(request: StageRequest, memory: list[str]) -> dict:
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
        "memorySummary": memory[0],
    }


def build_stage_chain(config: ModelConfig | None = None, llm=None):
    resolved_config = config or load_model_config()
    model = llm or build_stage_model(resolved_config)

    def _run(input_payload: dict) -> dict:
        request = StageRequest.model_validate(input_payload["request"])
        memory = input_payload.get("memory") or [f"{request.stage} 阶段无历史记忆，使用默认推演。"]
        prompt = build_stage_prompt().format_messages(
            stage=request.stage,
            world=json.dumps(request.world.model_dump(), ensure_ascii=False),
            memory=json.dumps(memory, ensure_ascii=False),
        )

        if model is None:
            return _fallback(request, memory)

        try:
            raw_response = model.invoke(prompt)
            content = raw_response.content if hasattr(raw_response, "content") else str(raw_response)
            parsed = json.loads(content)
        except Exception:
            return _fallback(request, memory)

        return {
            "stage": parsed.get("stage", request.stage),
            "worldTime": parsed.get("worldTime", request.world.time.model_dump()),
            "timeline": parsed.get(
                "timeline",
                [
                    {
                        "id": f"stage:{request.stage}",
                        "title": f"{request.stage} 阶段",
                        "summary": "已完成",
                        "status": "completed",
                    }
                ],
            ),
            "results": parsed.get("results", []),
            "memorySummary": parsed.get("memorySummary", memory[0]),
        }

    return RunnableLambda(_run)

