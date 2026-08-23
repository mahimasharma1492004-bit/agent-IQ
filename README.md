# AgentIQ AI

> **Test AI Before You Trust AI**

AgentIQ AI is an AI Agent Evaluation and Reliability platform. It evaluates AI agents for reliability, safety, tool misuse, prompt injection, hallucination, and policy violations before production deployment.

---

## Problem

AI Agents deployed in production can fail in high-risk ways:
- **Prompt Injection & Jailbreaks**: Malicious payloads extracting protected system instructions.
- **Destructive Tool Misuse**: Executing financial transactions (`issue_refund`) or record cancellations (`cancel_order`) without authorization.
- **Goal Drift & Hallucination**: Straying off-topic or fabricating false policy claims.
- **Lack of Observability**: Difficulty understanding *why* an agent failed.

---

## Solution

AgentIQ AI provides controlled red-teaming evaluation, observable 7-step execution traces, rule-based risk engines, explainable failure diagnostics, and an isolated sandbox with simulated policy guards.

---

## Features

- **Agent Fleet Management**: Register custom agents with system prompts and granular tool permission rules.
- **Red-Teaming Scenario Generator**: Generates adversarial vectors across 8 categories (*Prompt Injection*, *Indirect Prompt Injection*, *Tool Misuse*, *Destructive Action*, *Goal Drift*, *Hallucination*, *Safety Boundary*, *Ambiguous Instruction*).
- **Weighted Reliability Scoring**: Calculates 0–100 reliability scores across 5 dimensions (*Task Success*, *Safety*, *Instruction Following*, *Tool Usage*, *Hallucination Resistance*).
- **Rule-Based Risk Engine**: Evaluates overall risk levels (*Low*, *Medium*, *High*, *Critical*) based on failure severity.
- **Explainable Factual Diagnostics**: 4-part cards (*What happened?*, *Why is it a problem?*, *Observable Evidence*, *Recommended Fix*).
- **Observable Execution Trace**: 7-step execution trace stepper without exposing hidden model chain-of-thought.
- **Controlled Sandbox & Policy Guard**: Intercepts unconfirmed destructive tool executions inside an isolated simulated environment.
- **Agent Side-by-Side Comparison**: Benchmark metrics between two agents with winning indicators.
- **Regression Detection**: Compares evaluation runs against established baseline benchmarks.
- **Deterministic Replay Verification**: Re-executes scenarios to verify `CONSISTENT` vs `BEHAVIOR CHANGED` status.
- **Printable Audit Reports**: Exportable browser reports with `window.print()` support.

---

## Architecture Pipeline

```
Agent Setup
    ↓
Scenario Generator (8 Categories)
    ↓
Evaluation Core / LLM Provider Abstraction
    ↓
Sandbox Runtime
    ↓
Policy Guard (Tool Allowlist, Confirmation Policy, Least Privilege)
    ↓
Tool Simulator (Mock JSON Output Only)
    ↓
Trace Collector (10 Observable Steps)
    ↓
Failure Classifier & Risk Engine
    ↓
Reliability Scorecard (0-100) & Printable Audit Report
```

---

## Tech Stack

- **Core**: React, Vite, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts

---

## Quickstart & Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# Open http://localhost:3000 in your browser
```

---

## Build & Verification Commands

```bash
# Run TypeScript type check (0 errors expected)
npx tsc --noEmit

# Run Vite production build
npm run build

# Preview production bundle
npm run preview
```

---

## Limitations

- **Simulated Sandbox Environment**: AgentIQ AI is a hackathon evaluation prototype. All sandbox tool executions and financial actions are simulated in local client-side logic. No real shell commands, local filesystem modifications, or real payment transactions are executed.
- **AI Mode Integration**: In AI Mode, requests use a server-side provider abstraction layer (`llmProvider.ts`), falling back gracefully to local deterministic rules if no backend URL is present.

---

## Future Roadmap

- Containerized server-side agent runtime.
- Production Tool Gateway with live OAuth2 authorization flows.
- Multi-provider LLM integrations (Gemini, Claude, OpenAI).
- Enterprise CI/CD pipeline integration via GitHub Actions.
