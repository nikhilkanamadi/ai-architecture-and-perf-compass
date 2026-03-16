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

The frontend is set up for **GitHub Pages** as a single-page app.

1. **Enable Pages**  
   In your repo: **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**.

2. **Deploy**  
   Push to `main` (or run the workflow manually). The **Deploy to GitHub Pages** workflow builds the frontend with the correct base path and deploys the `frontend/dist` artifact.

3. **URL**  
   The site will be at **`https://<owner>.github.io/<repo-name>/`** (e.g. `https://myorg.github.io/signal-stack-ai-architecture/`).

4. **API when hosted on Pages**  
   The UI expects a backend at `http://localhost:8000` by default. For the hosted site, either:
   - Deploy the FastAPI backend elsewhere and build the frontend with that URL:  
     `VITE_API_BASE_URL=https://your-api.example.com npm run build`, then deploy the built `dist/`, or  
   - Use the static site for **Guide** and **Metrics Pack** only; **Scenario Intake**, **Simulation**, and **Compare** will fail until an API is configured.

**Build for a custom base path (e.g. custom domain):**  
`VITE_BASE=/ npm run build` in `frontend/` to use root as base.

**If the site shows 404:**
1. **Enable Pages:** Repo **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions** (not "Deploy from a branch"). Save.
2. **Run the workflow:** Go to the **Actions** tab, open **Deploy to GitHub Pages**, click **Run workflow** → **Run workflow**. Wait for the run to finish (green check).
3. **Wait a minute:** After the first successful deploy, the site can take 1–2 minutes to appear at `https://<owner>.github.io/<repo-name>/`.
4. **Use the correct URL:** Include the trailing slash, e.g. `https://nikhilkanamadi.github.io/ai-architecture-and-perf-compass/`.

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
