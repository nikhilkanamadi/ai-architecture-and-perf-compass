# Signal Stack AI Architecture

A **decision-support platform** that helps AI architecture and ML systems teams turn public benchmark, simulator, and profiler data into high-signal decisions—from day one.

---

## Why This Application Is Useful

### The Problem

Raw performance data is everywhere: MLPerf results, Nsight traces, Timeloop outputs, gem5 stats. But teams still waste weeks because:

- **It’s unclear which tool to use first** for a given problem (Nsight vs Timeloop vs gem5 vs Ramulator2).
- **Benchmarks are compared incorrectly**—e.g. offline throughput vs interactive latency, or simulated vs measured—leading to wrong conclusions.
- **Metrics are misunderstood**—e.g. high GPU utilization with low throughput (memory-bound), or confusing average latency with tail latency (P99).
- **Blind spots are invisible**—profiler output can’t predict future architectures; simulators don’t model real orchestration overhead.

High-value decisions need **normalization**, **comparability checks**, **bottleneck inference**, **tool-to-problem mapping**, and **explicit handling of what each source cannot tell you**. This app does that instead of only showing charts.

### What This App Does

- **Scenario-first intake** — You describe workload, hardware, target (latency vs throughput), and suspected issue. The app returns a **primary bottleneck hypothesis**, **ranked tool recommendations** (e.g. “Use Nsight Systems first”), **recommended next experiments**, and **blind spots** (what is still unknown).
- **Analytical simulation engine** — You tweak batch size, sequence length, model size, precision, GPU count, and interconnect. The app computes realistic metrics (compute/memory/interconnect utilization, throughput, latency, bytes/token) and scores bottlenecks so you see how choices shift the limiting factor.
- **Compare mode** — You run two configurations side-by-side. The app shows metric deltas, bottleneck shifts, and **comparability warnings** (e.g. precision or workload mismatch) so you don’t compare apples to oranges.
- **Metrics Pack** — Deep dives on the metrics that actually drive decisions: end-to-end latency, throughput, tail latency (P95/P99), effective GPU utilization, memory bandwidth pressure, scaling efficiency. Each includes definitions, formulas, use cases, what good teams ask, common mistakes, and how to measure.

The biggest day-one value is **decision hygiene**: compare only what’s comparable, know what each tool measures, which metrics matter first, where the blind spots are, and what the next best experiment is. That alone can save teams weeks of misdirected analysis.

---

## Who It’s For

| Audience | What they get |
|----------|----------------|
| **AI architecture teams** | Accelerator trade-offs, memory bottlenecks, performance validation, benchmark interpretation, design-space exploration. |
| **ML systems / inference teams** | Serving bottlenecks, utilization gaps, kernel launch overhead, latency/throughput trade-offs, tool and hardware selection. |
| **Researchers & performance engineers** | Simulator and profiler selection, metric interpretation, evidence quality, and explicit blind spots per tool. |

---

## What’s In This Repo

- **Frontend** — React + Vite + Tailwind + Radix UI. Guide, Metrics Pack, Scenario Intake, Simulation Engine, Compare.
- **Backend** — FastAPI. Recommendation engine (scenario → insight memo), simulation engine (params → metrics → bottlenecks → tools → experiments), and compare API with comparability warnings.
- **Docs** — Product PRD, system architecture, public data strategy and canonical schema, metrics/bottleneck framework, decision engine and scoring, roadmap and day-one execution (see root `.md` files).

---

## How to Run

### Backend (API, port 8000)

```bash
cd backend
source venv/bin/activate   # or: python -m venv venv && source venv/bin/activate
pip install fastapi uvicorn  # if needed
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

- API: **http://localhost:8000**  
- OpenAPI docs: **http://localhost:8000/docs**

### Frontend (UI, port 5173)

```bash
cd frontend
npm install
npm run dev
```

- App: **http://localhost:5173**

Use the app at **http://localhost:5173**; it calls the API at **http://localhost:8000**.

---

## GitHub Pages (single-page hosting)

### Option A: `docs/` folder (recommended — no Actions needed)

The built site lives in the **`docs/`** folder. GitHub can serve it with **Deploy from a branch**, so you don’t need GitHub Actions.

1. **Build into `docs/`** (from repo root):
   ```bash
   cd frontend && npm run build:docs
   ```
   This builds the app with the correct base path and writes `index.html`, `404.html`, `.nojekyll`, and assets into **`docs/`**.

2. **Commit and push** the `docs/` folder:
   ```bash
   git add docs/
   git commit -m "Update docs for GitHub Pages"
   git push origin main
   ```

3. **Turn on Pages:** Repo **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**. Choose branch **main** and folder **/docs**. Save.

4. **Open the site:**  
   **https://&lt;owner&gt;.github.io/&lt;repo-name&gt;/**  
   (e.g. **https://nikhilkanamadi.github.io/ai-architecture-and-perf-compass/**)

After that, any time you want to update the live site, run `npm run build:docs` in `frontend/`, then commit and push `docs/`.

### Option B: GitHub Actions

Alternatively, use the **Deploy to GitHub Pages** workflow: set **Source** to **GitHub Actions** in Settings → Pages. Each push to `main` (or a manual run) will build and deploy from `frontend/dist`.

### API when hosted on Pages

The UI expects a backend at `http://localhost:8000` by default. For the hosted site, either deploy the FastAPI backend elsewhere and set `VITE_API_BASE_URL` when building, or use the static site for **Guide** and **Metrics Pack** only (Scenario Intake, Simulation, and Compare need an API).

---

## Tech Stack

| Layer | Stack |
|-------|--------|
| Frontend | React 19, Vite 8, TypeScript, Tailwind CSS, Radix UI, Recharts, react-markdown |
| Backend | FastAPI, Pydantic |
| Logic | Rule- and formula-based scoring (no LLM in the loop); roofline-style simulation for metrics and bottlenecks |

---

## Principles

- **Scenario-first** — Start from the user’s bottleneck or decision, not the tool list.
- **Evidence-labeled** — Separate measured, simulated, benchmarked, and claimed results.
- **Comparable-or-not** — Prevent false comparisons; surface comparability warnings.
- **Actionable** — Recommend next experiment, next tool, and validation order.
- **Blind-spot aware** — Show what a metric or tool cannot tell you before you commit to a decision.

---

## License

See repository license file.
