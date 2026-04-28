from __future__ import annotations

import json
from pathlib import Path

from pydantic import BaseModel


class ModelConfig(BaseModel):
    provider: str
    model: str
    baseUrl: str
    apiKey: str
    temperature: float = 0.7
    stream: bool = True


def load_model_config(path: str | Path | None = None) -> ModelConfig:
    config_path = Path(path) if path is not None else Path(__file__).resolve().parents[1] / "config" / "model.json"
    return ModelConfig.model_validate(json.loads(config_path.read_text(encoding="utf-8")))

