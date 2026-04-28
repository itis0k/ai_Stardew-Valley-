from schemas import StageRequest


def test_stage_request_schema():
    payload = {
        "stage": "evening",
        "world": {
            "time": {"day": 1, "hour": 18, "minute": 0},
            "characters": [],
            "relations": {},
        },
        "mode": "stage-run",
    }
    parsed = StageRequest.model_validate(payload)
    assert parsed.stage == "evening"

