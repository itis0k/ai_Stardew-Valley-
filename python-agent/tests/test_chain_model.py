from chains import build_stage_chain
from schemas import StageRequest


class FakeMessage:
    def __init__(self, content: str):
        self.content = content


class FakeModel:
    def invoke(self, prompt):
        return FakeMessage(
            '{"stage":"evening","worldTime":{"day":1,"hour":18,"minute":0},"timeline":[{"id":"stage:evening","title":"evening 阶段","summary":"done","status":"completed"}],"results":[{"characterId":"elara","characterName":"Elara","stage":"evening","action":{"kind":"talk","target":"player"},"summary":"Elara 在 evening 选择和玩家交流。","details":{"role":"farmer","personality":"warm","location":"广场","relation":{"affection":2,"trust":6,"familiarity":4}}}],"memorySummary":"傍晚广场发生了互动。"}'
        )


def test_chain_uses_model_output_shape():
    chain = build_stage_chain(
        llm=FakeModel(),
    )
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

    assert output["stage"] == "evening"
