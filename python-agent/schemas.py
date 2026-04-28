from __future__ import annotations

from pydantic import BaseModel


class TimeState(BaseModel):
    day: int
    hour: int
    minute: int


class WorldState(BaseModel):
    time: TimeState
    characters: list[dict]
    relations: dict[str, dict]


class StageRequest(BaseModel):
    stage: str
    world: WorldState
    mode: str


class StageResponse(BaseModel):
    stage: str
    worldTime: TimeState
    timeline: list[dict]
    results: list[dict]
    memorySummary: str

