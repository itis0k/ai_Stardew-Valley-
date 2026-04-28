from schemas import StageRequest
from service import run_stage


def test_run_stage_returns_stage_payload():
    request = StageRequest.model_validate(
        {
            "stage": "evening",
            "world": {
                "time": {"day": 1, "hour": 18, "minute": 0},
                "characters": [
                    {
                        "id": "elara",
                        "name": "Elara",
                        "role": "farmer",
                        "personality": "warm",
                        "schedule": ["field"],
                    }
                ],
                "relations": {"player:elara": {"affection": 2, "trust": 6, "familiarity": 4}},
            },
            "mode": "stage-run",
        }
    )

    result = run_stage(request)
    assert result["stage"] == "evening"
    assert len(result["results"]) == 1

