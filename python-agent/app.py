from __future__ import annotations

from schemas import StageRequest
from service import run_stage

try:
    from fastapi import FastAPI
except Exception:  # pragma: no cover - optional dependency in this workspace
    FastAPI = None


def create_app():
    if FastAPI is None:
        raise RuntimeError("fastapi is not installed")

    app = FastAPI()

    @app.post("/api/agent/stage")
    def stage(request: StageRequest):
        return run_stage(request)

    return app


app = None if FastAPI is None else create_app()

