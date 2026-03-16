from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from .schemas import (
    Scenario, InsightMemo, SimulationParams, SimulationResult,
    SyntheticObservation, CompareResult
)
from .engine import generate_insight_memo
from .simulator import run_simulation, compare_runs
from .synthetic_data import SYNTHETIC_OBSERVATIONS

app = FastAPI(title="Signal Stack AI Architecture API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Phase 1: Scenario Recommendation ──

@app.post("/api/recommend", response_model=InsightMemo)
def recommend(scenario: Scenario):
    return generate_insight_memo(scenario)

# ── Phase 2: Simulation Engine ──

@app.post("/api/simulate", response_model=SimulationResult)
def simulate(params: SimulationParams):
    """Run a simulation with the given hardware/workload parameters."""
    return run_simulation(params)

@app.get("/api/observations", response_model=List[SyntheticObservation])
def get_observations():
    """Return the full synthetic observation dataset."""
    return SYNTHETIC_OBSERVATIONS

@app.post("/api/compare", response_model=CompareResult)
def compare(params_a: SimulationParams, params_b: SimulationParams):
    """Compare two simulation configurations side-by-side."""
    result_a = run_simulation(params_a)
    result_b = run_simulation(params_b)
    return compare_runs(result_a, result_b)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
