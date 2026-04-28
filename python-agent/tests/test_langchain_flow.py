from schemas import StageRequest
from prompts import build_prompt_payload


def test_build_prompt_payload_includes_memory():
    request = StageRequest.model_validate(
        {
            "stage": "evening",
            "world": {
                "time": {"day": 1, "hour": 18, "minute": 0},
                "characters": [],
                "relations": {},
            },
            "mode": "stage-run",
        }
    )
    payload = build_prompt_payload(request, ["傍晚广场发生了互动。"])
    assert payload["stage"] == "evening"
    assert payload["memory"] == ["傍晚广场发生了互动。"]

