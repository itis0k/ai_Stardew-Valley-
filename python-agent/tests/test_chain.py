from chains import build_stage_chain


def test_build_stage_chain_returns_structured_output():
    chain = build_stage_chain()
    output = chain.invoke(
        {
            "request": {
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
                    "relations": {
                        "player:elara": {"affection": 2, "trust": 6, "familiarity": 4}
                    },
                },
                "mode": "stage-run",
            }
        }
    )

    assert output["results"][0]["characterName"] == "Elara"
    assert output["results"][0]["action"]["kind"] == "talk"
