# RevOps Command Center

A full-stack GTM health dashboard with Six Sigma process control, animated KPI metrics, and multi-chart revenue analytics — built for ops teams who want everything on one screen.

## What It Does

A single-page executive dashboard displaying:

- **ARR Growth vs. Target** — monthly recurring revenue trajectory
- **Pipeline Velocity** — average days-to-close trend over time
- **Revenue Waterfall** — new ARR vs. expansion vs. churn breakdown
- **GTM Funnel Conversion** — stage-by-stage yield from Lead → Closed Won
- **Six Sigma Control Chart** — individuals chart (I-chart) with UCL/LCL ±3σ for win rate monitoring
- **Cohort Retention Analysis** — monthly customer retention curves

KPI cards include animated counters, sparklines, delta indicators, and health rings. The background runs a live canvas particle network.

## Tech Stack

- React 18
- Recharts (LineChart, AreaChart, BarChart, ReferenceLine)
- Vite
- Canvas API (particle network)

## Run Locally

```bash
# 1. Clone
git clone https://github.com/martymcfli/revops-command-center.git
cd revops-command-center

# 2. Install
npm install

# 3. Start
npm run dev
```

No API keys required — all data is simulated for demo purposes.

## Design

Dark navy UI with indigo/purple gradient accents, rotating gradient borders on KPI cards, and a live animated particle network background. Built to look like something an ops team would actually want running on a second monitor.

---

Built by [Owen McCormick](https://omccormick.com)
