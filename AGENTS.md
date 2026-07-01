# agentos-mc-dashboard-mobile — SDLC Drill #3

## Project
Mobile-first reorganization of AgentOS Mission Control dashboard. Two co-equal crews (Mission Control + SDLC), bottom navigation, card-based data views, v1/v2 consolidation, structural screenshots.

## Architecture
- **Source of truth:** `index.html`, `tokens.css`, `components.js`, `refresh.js`, `server.py` in `src/`
- **Production path:** `~/workspace/hermes-agent/agent-mission-control/` (deployed by DevOps in Phase E)
- **No frameworks** — vanilla HTML/CSS/JS only
- **0 new pip/deb dependencies** — stdlib Python only
- **5 breakpoints preserved:** 360/600/768/1024/1440px

## Environment
- Host: Termux + proot-distro Ubuntu on Android (aarch64)
- Python 3.11.15, PEP 668
- Dashboard server: `cd src && python3 server.py` (port 51763)

## Coding Standards
- HTML: semantic elements, accessible labels
- CSS: custom properties in `tokens.css`, mobile-first media queries
- JS: vanilla ES6+, no frameworks, `components.js` for reusable UI factories
- Python: PEP 8, type hints, Google-style docstrings
- Touch targets ≥44×44px, bottom nav bar 48px tall

## Model Routing

| Role | Model | Provider | Dispatch |
|------|-------|----------|----------|
| Architect | deepseek-v4-pro | deepseek | delegate_task |
| Reviewer | deepseek-v4-pro | deepseek | delegate_task |
| Coder | kimi-k2.7-code | kimi | hermes chat subprocess |
| Tester | kimi-k2.7-code | kimi | hermes chat subprocess |
| DevOps | kimi-k2.7-code | kimi | hermes chat subprocess |

## Dispatching from this repo
```bash
cd ~/workspace/.hermes/projects/repo-005
hermes chat -q "<task>" --model <model> --provider <provider> -w -s <skill>
```

## Key Deliverables (11 issues, 6 PRs, 1 milestone)
- PR #1: ARCHITECTURE.md (design)
- PR #2: Bottom nav + mobile IA (B1)
- PR #3: Unified crew + card components (B2)
- PR #4: SDLC section promotion (B3)
- PR #5: v1/v2 consolidation (B4)
- PR #6: UX polish + structural screenshots (B5)

## References
- PRD: `okf_memory/plans/prd-mobile-first-sdlc-integration-drill-3.md`
- GitHub: `thf679/agentos-mc-dashboard-mobile` (milestone #1)
