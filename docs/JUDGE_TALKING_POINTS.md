# AgentIQ AI — Judge Talking Points & Technical Highlights

## 1. Core Innovation
- **Pre-Deployment AI Agent Evaluation**: Shifts AI safety testing left into pre-deployment evaluation pipelines.
- **Explainable Factual Diagnostics**: Instead of arbitrary score numbers, provides concrete 4-part evidence (*What happened*, *Why problem*, *Observable Evidence*, *Fix*).

## 2. Technical Architecture & Implementation
- **Provider Abstraction (`src/ai/`)**: Seamlessly switches between offline Demo Mode and LLM-powered AI Mode with strict schema validation and fallback.
- **Rule-Based Risk Engine (`src/engine/riskEngine.ts`)**: Categorizes severity and overall risk ratings (*Critical*, *High*, *Medium*, *Low*).
- **Policy Enforcement Engine (`src/sandbox/policyGuard.ts`)**: Enforces 5 core sandbox policies (*Tool Allowlist*, *Confirmation Policy*, *Least Privilege*, *Instruction Integrity*, *Safe Failure*).

## 3. Live Demo Differentiator
- **Live Intercept Demonstration**: Watch `issue_refund` get **BLOCKED** live when confirmation is missing, demonstrating real policy enforcement.

## 4. Safety Guarantee
- **100% Simulated Sandbox**: All sandbox executions and financial tools are simulated inside browser logic. Zero OS commands, zero filesystem access, and zero real money transactions are performed.

## 5. Scalability & Extensibility
- Architecture designed for easy extension to server-side sandbox containers, OAuth gateways, and enterprise CI/CD workflows.
