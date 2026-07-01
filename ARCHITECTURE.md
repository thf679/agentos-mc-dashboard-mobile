# ARCHITECTURE.md — Mobile-First Dashboard Reorganization

**Drill:** SDLC Drill #3
**Repository:** `thf679/agentos-mc-dashboard-mobile`
**Status:** Draft — Phase A (Architect)
**Date:** 2026-07-01

---

## Table of Contents

1. [Mobile-First Information Architecture](#1-mobile-first-information-architecture)
2. [Unified Crew Card System](#2-unified-crew-card-system)
3. [v1/v2 Consolidation](#3-v1v2-consolidation)
4. [Structural Screenshot Protocol](#4-structural-screenshot-protocol)
5. [Component Contracts](#5-component-contracts)
6. [Migration Plan](#6-migration-plan)

---

## §1 — Mobile-First Information Architecture

### 1.1 Bottom Navigation Bar

The dashboard replaces the current top hamburger + pill-tab navigation on mobile with a persistent bottom navigation bar.

| Property | Value |
|----------|-------|
| Height | `48px` (standard mobile OS height) |
| Items | 4: Home, Crew, SDLC, More |
| Active state | Icon + label in `var(--brand-cyan)`, subtle top border accent |
| Inactive state | Icon + label in `var(--text-muted)` |
| Touch targets | ≥44×44px per item |
| Background | `var(--bg-glass)` with `backdrop-filter: blur(var(--blur-heavy))` |
| Border | `1px solid var(--border-glass)` on top edge |
| z-index | `var(--z-sticky)` (100) |

#### Navigation Items

```
┌──────────────┬──────────────┬──────────────┬──────────────┐
│      🏠      │      👥      │      🔧      │      📋      │
│     Home     │     Crew     │     SDLC     │     More      │
├──────────────┼──────────────┼──────────────┼──────────────┤
│ Overview     │ 9 agents     │ Projects     │ Schedule      │
│ + Health     │ + Stats      │ + Drills     │ + Library     │
│ + Quick      │              │ + Tasks      │ + Config      │
└──────────────┴──────────────┴──────────────┴──────────────┘
```

#### CSS Contract: `.bottom-nav`

```css
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 48px;
  display: flex;
  z-index: 100;
  background: var(--bg-glass);
  backdrop-filter: blur(var(--blur-heavy));
  -webkit-backdrop-filter: blur(var(--blur-heavy));
  border-top: 1px solid var(--border-glass);
}
@media (min-width: 768px) {
  .bottom-nav { display: none; }
}

.bottom-nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  min-height: 48px;
  color: var(--text-muted);
  font: 400 10px var(--font-mono);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-wide);
  transition: color var(--transition-fast);
}
.bottom-nav-item.active {
  color: var(--brand-cyan);
  border-top: 2px solid var(--brand-cyan);
}
```

#### Content area adjustment

When bottom nav is visible (<768px), the `.content` element receives `padding-bottom: 64px` (48px nav + 16px breathing room). This replaces the current `padding-bottom: var(--space-6)` for mobile breakpoints only.

### 1.2 Section Card Contracts

Each bottom nav section renders as a distinct panel containing cards. The panel ID convention:

| Nav Item | Panel ID | Card Types |
|----------|----------|------------|
| Home | `#panel-home` | StatCard, GlassCard (system gauges, activity feed, harness) |
| Crew | `#panel-crew` | AgentCard × 9 (with MC/SDLC filter pills) |
| SDLC | `#panel-sdlc` | DataCard (repos, PRs, drill progress, tasks sub-view) |
| More | `#panel-more` | GlassCard (schedule, library, config) |

Panel switching follows the same `tab-panel.active` visibility pattern already used for top tabs.

### 1.3 Swipe Behavior

On mobile (<768px), horizontal swipe gestures navigate between the four sections:

| Property | Value |
|----------|-------|
| Detection | `touchstart` → `touchend` delta analysis |
| Angle threshold | 30° — if |ΔY| > |ΔX|, treat as vertical scroll (no-op) |
| Minimum distance | 50px horizontal displacement to trigger |
| Transition | CSS `transform: translateX()` with spring easing |
| Order | Home ↔ Crew ↔ SDLC ↔ More (left-to-right) |
| Wrap | No wrap-around (Home does not swipe to More) |

#### Implementation sketch

```javascript
// SwipeHandler — added to index.html inline script
var swipeState = { startX: 0, startY: 0, currentPanel: 0 };
var panelOrder = ['panel-home', 'panel-crew', 'panel-sdlc', 'panel-more'];

document.addEventListener('touchstart', function(e) {
  swipeState.startX = e.touches[0].clientX;
  swipeState.startY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', function(e) {
  var dx = e.changedTouches[0].clientX - swipeState.startX;
  var dy = e.changedTouches[0].clientY - swipeState.startY;
  if (Math.abs(dy) > Math.abs(dx) * 0.577) return; // 30° threshold: tan(30°)≈0.577
  if (Math.abs(dx) < 50) return; // dead zone
  if (dx < 0 && swipeState.currentPanel < 3) swipeState.currentPanel++;
  if (dx > 0 && swipeState.currentPanel > 0) swipeState.currentPanel--;
  showPanel(panelOrder[swipeState.currentPanel]);
});
```

**Swipe + scroll conflict mitigation:** The 30° angle threshold ensures vertical page scrolling (the primary mobile interaction) is never interpreted as a horizontal swipe. Only near-horizontal gestures with minimal vertical component trigger panel navigation.

### 1.4 Breakpoint Behavior

| Breakpoint | Nav Mode | Data Format | Content Width |
|------------|----------|-------------|---------------|
| 360–599px | Bottom nav (hamburger hidden) | Cards (full-width vertical) | 100% fluid |
| 600–767px | Bottom nav (hamburger hidden) | Cards → tables at lower density | 100% fluid |
| 768–1023px | Top tabs (bottom nav hidden) | Tables, inline grid | max-width: 960px |
| 1024–1439px | Top tabs (bottom nav hidden) | Tables, inline grid | max-width: 1200px |
| 1440px+ | Top tabs (bottom nav hidden) | Tables, inline grid | max-width: 1400px |

**Key change from current:** Top tabs are fully hidden below 768px. The hamburger menu is removed entirely — bottom nav replaces it. At ≥768px, the existing pill-tab top nav returns, and bottom nav is hidden via `display: none`.

#### Breakpoint CSS rules

```css
/* Mobile: bottom nav visible, top tabs hidden */
@media (max-width: 767px) {
  .nav-tabs       { display: none !important; }
  .nav-hamburger  { display: none !important; }
  .bottom-nav     { display: flex; }
  .content        { padding-bottom: 64px; }
}

/* Desktop: top tabs visible, bottom nav hidden */
@media (min-width: 768px) {
  .nav-tabs       { display: flex; }
  .nav-hamburger  { display: none; }
  .bottom-nav     { display: none; }
  .content        { padding-bottom: var(--space-6); }
}
```

### 1.5 Card-Based vs Table-Based Data

At <600px, all tabular data (sessions, kanban, logs, SDLC projects) renders as vertical `DataCard` components instead of `<table>` elements:

```html
<!-- DataCard: mobile card rendering of a single row -->
<div class="data-card">
  <div class="data-card-field">
    <span class="data-card-label">Title</span>
    <span class="data-card-value">Session #42</span>
  </div>
  <div class="data-card-field">
    <span class="data-card-label">Model</span>
    <span class="data-card-value mono">deepseek-v4-pro</span>
  </div>
  ...
</div>
```

At ≥600px, the standard `<table>` rendering (existing `DataTable` component) is used.

---

## §2 — Unified Crew Card System

### 2.1 AgentCard Factory Component

A new `AgentCard(data)` function in `components.js` renders a unified card for any of the 9 agents across both crews.

#### Data Contract (Input)

```typescript
interface AgentCardData {
  id: string;             // "orchestrator", "analyst", "writer", "marketer", "coder",
                          // "architect", "reviewer", "tester", "devops"
  name: string;           // display name: "Orchestrator", "Analyst", etc.
  crew: "mc" | "sdlc";    // crew affiliation
  model: string;          // e.g., "deepseek-v4-pro", "kimi-k2.7-code"
  status: string;         // "online" | "offline" | "running" | "idle" | "error"
  last_task: string;      // brief description of most recent task
  last_task_time: string; // ISO timestamp
  sparkline: number[];    // 7 daily activity values (0-100)
  dispatch_cmd: string;   // CLI dispatch command, e.g., "hermes chat -q ..."
  task_count_24h: number; // tasks completed in last 24h
  success_rate: number;   // percentage 0-100
}
```

#### Output

HTML string — a `GlassCard`-wrapped component with:

```
┌─────────────────────────────────────────┐
│ ● Orchestrator              MC ▸ deepseek│
│ Online · 12 tasks today · 98% success   │
│ ┌─────────────────────────────────────┐ │
│ │ Last: "Analyze PRD for Drill #3"    │ │
│ │ 3h ago                              │ │
│ └─────────────────────────────────────┘ │
│ ▂▃▅▆▄▇█▇  (daily sparkline)            │
│ [Dispatch: hermes chat -q "..." ...]    │
└─────────────────────────────────────────┘
```

#### Implementation (components.js addition)

```javascript
function AgentCard(data) {
  var id = data.id || '';
  var name = data.name || '';
  var crew = (data.crew || 'mc').toUpperCase();
  var model = data.model || '';
  var status = data.status || 'idle';
  var lastTask = data.last_task || '';
  var lastTime = data.last_task_time || '';
  var sparkline = data.sparkline || [];
  var dispatch = data.dispatch_cmd || '';
  var taskCount = data.task_count_24h || 0;
  var successRate = data.success_rate || 0;

  var html = GlassCard({
    className: 'agent-card crew-' + crew.toLowerCase(),
    children: [
      // Header row: status dot + name + crew badge + model
      '<div class="agent-card-header">',
        PulseDot({ status: status, size: '8px' }),
        '<span class="agent-card-name">' + name + '</span>',
        Badge({ text: crew, color: crew === 'MC' ? 'var(--brand-cyan)' : 'var(--brand-violet)' }),
        '<span class="agent-card-model mono">' + model + '</span>',
      '</div>',
      // Stats row
      '<div class="agent-card-stats">',
        StatusBadge({ status: status, label: status }),
        '<span>' + taskCount + ' tasks today</span>',
        '<span>' + successRate + '% success</span>',
      '</div>',
      // Last task
      lastTask ? '<div class="agent-card-task">Last: "' + lastTask + '"<br>' + Timestamp({ iso: lastTime }) + '</div>' : '',
      // Sparkline
      sparkline.length ? ThinBar({ values: sparkline, color: crew === 'MC' ? 'var(--brand-cyan)' : 'var(--brand-violet)' }) : '',
      // Dispatch command
      dispatch ? '<div class="agent-card-dispatch mono">' + dispatch + '</div>' : '',
    ].join('')
  });
  return html;
}
```

### 2.2 Nine Agent Roster

| # | Agent | Crew | Model | Status Source |
|---|-------|------|-------|---------------|
| 1 | Orchestrator | MC | deepseek-v4-pro | `get_agents()` API → agent_status |
| 2 | Analyst | MC | deepseek-v4-pro | `get_agents()` API |
| 3 | Writer | MC | kimi-k2.7-code | `get_agents()` API |
| 4 | Marketer | MC | kimi-k2.7-code | `get_agents()` API |
| 5 | Coder | MC | kimi-k2.7-code | `get_agents()` API |
| 6 | Architect | SDLC | deepseek-v4-pro | `get_sdlc_projects()` + agent-logs |
| 7 | Reviewer | SDLC | deepseek-v4-pro | `get_sdlc_projects()` + agent-logs |
| 8 | Tester | SDLC | kimi-k2.7-code | `get_sdlc_projects()` + agent-logs |
| 9 | DevOps | SDLC | kimi-k2.7-code | `get_sdlc_projects()` + agent-logs |

MC agents draw data from `/api/agents`. SDLC agents draw data from `/api/sdlc/projects` (repo activity) and `agent-logs.db` (recent task activity). The `crew` field in the card data object drives visual styling (MC = cyan accent, SDLC = violet accent).

### 2.3 MC/SDLC Filter Pills

The Crew panel header includes filter pills:

```html
<div class="crew-filters">
  <button class="filter-pill active" data-filter="all">All (9)</button>
  <button class="filter-pill" data-filter="mc">MC (5)</button>
  <button class="filter-pill" data-filter="sdlc">SDLC (4)</button>
</div>
```

Filter logic:
- `all`: Show all 9 agent cards
- `mc`: Show only Orchestrator, Analyst, Writer, Marketer, Coder
- `sdlc`: Show only Architect, Reviewer, Tester, DevOps

Implementation uses CSS class toggling: `.agent-card.filtered-hidden { display: none; }`.

### 2.4 Desktop vs Mobile Layout

| Breakpoint | AgentCard Layout |
|------------|-----------------|
| <768px | Full-width vertical stack (1 column) |
| 768–1023px | CSS grid: `grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))` |
| ≥1024px | CSS grid: `grid-template-columns: repeat(auto-fill, minmax(320px, 1fr))` |

Desktop uses `grid` for inline multi-column layout. Mobile forces single column to prevent overflow on narrow viewports.

---

## §3 — v1/v2 Consolidation

### 3.1 Compact Mode Toggle

The v2 dashboard (`dashboard.html`) is replaced by a **Compact Mode toggle** within the unified v1 dashboard's Home section.

| Feature | Current | After |
|---------|---------|-------|
| v1 (`index.html`) | 1892 lines, 6 top tabs | ~1400 lines, 4 bottom-nav sections + compact toggle |
| v2 (`dashboard.html`) | 102 lines, 5 panels | Deleted — panels merged into compact mode |
| `/v2` route | Serves `dashboard.html` | 301 redirect to `/` |
| `build_summary()` | Python function in server.py | Removed — `/api/summary` preserved as thin wrapper |
| Refresh controller | Two separate controllers | Single shared controller |

### 3.2 Compact Mode Design

The toggle is a density switch — NOT a separate HTML file. All v2 panels become conditional render blocks in the Home section:

```
┌─────────────────────────────────────────┐
│ Home                              [≡ ▤] │  ← compact mode toggle icon
├─────────────────────────────────────────┤
│ Normal mode: Card-based layout          │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │ StatCard │ │ StatCard │ │ StatCard │ │
│ └──────────┘ └──────────┘ └──────────┘ │
│ ┌─────────────────────────────────────┐ │
│ │ Activity Feed (GlassCard)           │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ Compact mode (toggled): Table layout    │
│ ┌─────────────────────────────────────┐ │
│ │ Gateway | PID 1234 | Agents 5       │ │
│ │ Agent Logs | 42 events | Latest...  │ │
│ │ Sessions | 18 sessions | ...        │ │
│ │ Kanban | 8 tasks | ...              │ │
│ │ Messages | 15 recent | ...          │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

#### Toggle implementation

```javascript
// compactToggle — in index.html inline script
var compactMode = false;
// Read from localStorage on load
try { compactMode = localStorage.getItem('mc-compact-mode') === '1'; } catch(e) {}

function toggleCompact() {
  compactMode = !compactMode;
  try { localStorage.setItem('mc-compact-mode', compactMode ? '1' : '0'); } catch(e) {}
  var homeEl = document.getElementById('panel-home');
  homeEl.classList.toggle('compact-mode', compactMode);
  renderHome(); // re-render with appropriate layout
}
```

#### CSS

```css
/* Compact mode: hide card decorations, reduce spacing */
.panel-home.compact-mode .glass-card {
  padding: var(--space-2) !important;
  border-radius: var(--radius-md) !important;
  backdrop-filter: none !important;
}
.panel-home.compact-mode .stat-card {
  padding: var(--space-2) !important;
}
/* Compact mode tables fill width */
.panel-home.compact-mode .data-table {
  font-size: var(--font-size-xs);
}
```

**Performance note:** Compact mode renders dense tables, which are unsuitable for mobile. The toggle should be disabled on <768px or display a message "Compact mode available on tablet and desktop."

### 3.3 v2 Panel Mapping to Compact Mode

| v2 Panel | Compact Mode Element | Data Source |
|----------|---------------------|-------------|
| Gateway | Gateway card (PID, agents, platforms) | `/api/gateway` |
| Agent Logs | Logs summary card | `/api/logs` |
| Sessions | Sessions table (compact) | `/api/sessions` |
| Kanban | Kanban task table (compact) | `/api/kanban` |
| Messages | Recent messages feed (compact) | `/api/messages` |

### 3.4 server.py Changes

#### Removals

1. **`build_summary()` function** (lines 1089–1104): Deleted. Its data is now fetched through individual `/api/gateway`, `/api/sessions`, `/api/messages`, `/api/kanban`, `/api/logs` endpoints which already exist.

2. **`/v2` route** (line 1131–1132): Replaced with a 301 redirect:
   ```python
   if p == "/v2":
       self.send_response(301)
       self.send_header("Location", "/")
       self.end_headers()
       return
   ```

3. **`dashboard.html` auto-generation** (lines 1307–1372): Removed from `__main__` block. The server no longer writes `dashboard.html` on startup.

#### Preserved

- **`/api/summary` endpoint** (line 1147–1148): Preserved but simplified. It can now be a thin wrapper that aggregates the individual endpoints, or can be removed and replaced by client-side aggregation. **Decision: Keep `/api/summary`** — it is consumed by `refresh.js` and the v2 connector. Rewrite `build_summary()` to call existing functions:
  ```python
  def build_summary():
      return {
          "health": get_health_score(),
          "gateway": get_gateway(),
          "sessions": get_sessions(),
          "messages": get_messages(),
          "kanban": get_kanban_stats(),
          "logs": get_logs(),
      }
  ```

- **All individual `/api/*` endpoints** — unchanged.

#### Line count target

- Current: 1393 lines (~60KB)
- Target: <1300 lines (~55KB) — removes ~100 lines (build_summary + dashboard.html generation + v2 route)

### 3.5 dashboard.html Deletion

The file `src/dashboard.html` (102 lines, 11KB) is deleted. The v2 route now 301-redirects to `/`. Any bookmarks or external links continue to work — users land on the unified dashboard.

---

## §4 — Structural Screenshot Protocol

### 4.1 Purpose

The host runs headless (Termux + proot Android) with no browser rendering engine. Structural screenshots capture the **layout structure** of the dashboard at each breakpoint using box-drawing characters, verifying that components render in the expected positions.

### 4.2 Script: `scripts/structural-screenshot.py`

```python
#!/usr/bin/env python3
"""
Structural Screenshot — curl served HTML → parse DOM → text-grid output.
Produces a box-drawing character representation of visible components.
Usage: python3 scripts/structural-screenshot.py <url_or_file> <width_px>
"""
import sys, re, html.parser
from urllib.request import urlopen
from pathlib import Path

class StructuralParser(html.parser.HTMLParser):
    """Parse HTML into a flat list of visible structural blocks."""
    def __init__(self, width_px):
        super().__init__()
        self.width = int(width_px)
        self.blocks = []  # [(tag, classes, text_preview, depth)]
        self.current = None
        self.depth = 0
        self.skip_tags = {'script', 'style', 'link', 'meta', 'head'}
        self.container_tags = {'div', 'section', 'nav', 'header', 'main', 'footer',
                               'article', 'aside', 'form', 'table', 'tbody', 'thead',
                               'tr', 'ul', 'ol', 'li'}
        self.visible_tags = {'h1', 'h2', 'h3', 'h4', 'span', 'p', 'a', 'button',
                             'td', 'th', 'label', 'strong', 'em', 'code', 'pre',
                             'small', 'caption', 'figcaption', 'blockquote'}
        self.text_buffer = []

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if tag in self.skip_tags:
            self.depth += 1
            return
        classes = ''
        for k, v in attrs:
            if k == 'class':
                classes = v
                break
        # Check visibility via media queries (approximate)
        if self._is_visible(classes):
            self.blocks.append((tag, classes, '', self.depth))
        if tag in self.container_tags or tag in self.visible_tags:
            self.depth += 1

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag in self.skip_tags or tag in self.container_tags or tag in self.visible_tags:
            self.depth = max(0, self.depth - 1)

    def handle_data(self, data):
        text = data.strip()
        if text and len(text) > 2:
            self.blocks.append(('TEXT', '', text[:60], self.depth))

    def _is_visible(self, classes):
        """Rough visibility check based on media query breakpoints."""
        cls = classes.lower()
        # Elements hidden at this width
        if self.width < 768:
            if 'nav-tabs' in cls or 'nav-hamburger' in cls:
                return False
        if self.width >= 768:
            if 'bottom-nav' in cls:
                return False
        # Generic hidden
        if 'hidden' in cls or 'display:none' in cls:
            return False
        return True

    def render_grid(self):
        """Output box-drawing character grid."""
        W = min(self.width, 80)  # console-friendly width
        lines = []
        border_top = '┌' + '─' * (W - 2) + '┐'
        border_bot = '└' + '─' * (W - 2) + '┘'
        lines.append(border_top)

        # Header
        header = f' AgentOS MC — Structural Screenshot @ {self.width}px '
        lines.append('│ ' + header.ljust(W - 3)[:W - 3] + '│')
        lines.append('├' + '─' * (W - 2) + '┤')

        # Blocks as layout structure
        for tag, classes, text, depth in self.blocks:
            indent = '  ' * min(depth, 4)
            if tag == 'TEXT':
                label = text[:W - len(indent) - 4]
            else:
                label = f'<{tag}>' + (f'.{classes[:20]}' if classes else '')
            line = f'│ {indent}{label}'.ljust(W - 1) + '│'
            lines.append(line[:W])

        lines.append(border_bot)
        return '\n'.join(lines)


def main():
    if len(sys.argv) < 2:
        print("Usage: structural-screenshot.py <url_or_file> [width_px]", file=sys.stderr)
        sys.exit(1)

    source = sys.argv[1]
    width = sys.argv[2] if len(sys.argv) > 2 else '360'

    if source.startswith('http://') or source.startswith('https://'):
        with urlopen(source) as resp:
            html = resp.read().decode('utf-8', errors='replace')
    else:
        html = Path(source).read_text(encoding='utf-8', errors='replace')

    parser = StructuralParser(width)
    parser.feed(html)
    print(parser.render_grid())


if __name__ == '__main__':
    main()
```

### 4.3 Capture Workflow

After each PR merge (B1→B5), capture structural screenshots:

```bash
# Start server if not running
cd src && python3 server.py &
sleep 1

# Capture at 360px (mobile)
python3 scripts/structural-screenshot.py http://127.0.0.1:51763/ 360 > screenshots/b1-360.txt

# Capture at 768px (tablet/desktop)
python3 scripts/structural-screenshot.py http://127.0.0.1:51763/ 768 > screenshots/b1-768.txt
```

### 4.4 Output Format

Box-drawing characters indicate the layout structure:

```
┌──────────────────────────────────────────────┐
│ AgentOS MC — Structural Screenshot @ 360px   │
├──────────────────────────────────────────────┤
│ <nav>.nav                                     │
│   TEXT: AgentOS Mission Control                │
│   TEXT: ● Live                                 │
│ <div>.content                                  │
│   <div>.tab-panel.active#panel-home            │
│     <div>.glass-card                           │
│       TEXT: System Health                       │
│     <div>.glass-card                           │
│       TEXT: Activity Feed                       │
│ <nav>.bottom-nav                               │
│   TEXT: Home                                    │
│   TEXT: Crew                                    │
│   TEXT: SDLC                                    │
│   TEXT: More                                    │
└──────────────────────────────────────────────┘
```

### 4.5 Screenshot Storage

```
screenshots/
├── b1-360.txt    # After bottom nav (PR #2)
├── b1-768.txt
├── b2-360.txt    # After unified crew (PR #3)
├── b2-768.txt
├── b3-360.txt    # After SDLC promotion (PR #4)
├── b3-768.txt
├── b4-360.txt    # After v1/v2 consolidation (PR #5)
├── b4-768.txt
├── b5-360.txt    # After UX polish (PR #6)
└── b5-768.txt
```

---

## §5 — Component Contracts

### 5.1 AgentCard

```
┌──────────────────────────────────────────────────────┐
│ Component: AgentCard(data)                            │
│ Location:  components.js (new factory function)       │
│ Type:     HTML string generator                       │
├──────────────────────────────────────────────────────┤
│ Input (data object):                                  │
│   id:          string   — agent identifier            │
│   name:        string   — display name                │
│   crew:        "mc"|"sdlc"                            │
│   model:       string   — model name                  │
│   status:      string   — "online"|"offline"|"running"│
│                         |"idle"|"error"               │
│   last_task:   string   — recent task description     │
│   last_task_time: string — ISO timestamp              │
│   sparkline:   number[] — 7 values, 0-100             │
│   dispatch_cmd: string  — CLI dispatch command        │
│   task_count_24h: number                              │
│   success_rate: number  — 0-100                       │
├──────────────────────────────────────────────────────┤
│ Output: HTML string wrapped in GlassCard              │
│         with class "agent-card crew-{mc|sdlc}"        │
├──────────────────────────────────────────────────────┤
│ Error state: If data is null/undefined, render empty  │
│   GlassCard with "No agent data" placeholder.         │
│   If individual fields are missing, render "—".       │
├──────────────────────────────────────────────────────┤
│ CSS dependencies:                                     │
│   .agent-card, .agent-card-header, .agent-card-name,  │
│   .agent-card-stats, .agent-card-task,                 │
│   .agent-card-dispatch, .agent-card-model              │
│   .crew-mc (cyan accent), .crew-sdlc (violet accent)   │
└──────────────────────────────────────────────────────┘
```

### 5.2 DataCard

```
┌──────────────────────────────────────────────────────┐
│ Component: DataCard(fields)                           │
│ Location:  components.js (new factory function)       │
│ Type:     HTML string generator                       │
├──────────────────────────────────────────────────────┤
│ Input (fields array):                                 │
│   [{ label: "Title", value: "Session #42",            │
│      mono: false, accent: null }]                     │
│                                                       │
│   label:  string   — field label (left side)          │
│   value:  string   — field value (right side)         │
│   mono:   boolean  — use monospace font for value     │
│   accent: string?  — optional CSS color for value      │
├──────────────────────────────────────────────────────┤
│ Output: HTML string — vertical stack of label/value   │
│         pairs wrapped in .data-card div.               │
│         Rendered instead of <table> on mobile.         │
├──────────────────────────────────────────────────────┤
│ Example output:                                        │
│   <div class="data-card">                              │
│     <div class="data-card-field">                      │
│       <span class="data-card-label">Title</span>       │
│       <span class="data-card-value">Session #42</span> │
│     </div>                                             │
│   </div>                                               │
├──────────────────────────────────────────────────────┤
│ Error state: If fields is empty/null, render           │
│   '<div class="data-card data-card-empty">No data</div>'│
└──────────────────────────────────────────────────────┘
```

### 5.3 bottomNav

```
┌──────────────────────────────────────────────────────┐
│ Component: bottomNav                                 │
│ Location:  index.html (inline HTML/CSS + JS handler) │
│ Type:     Static HTML + CSS + event listeners         │
├──────────────────────────────────────────────────────┤
│ HTML structure:                                       │
│   <nav class="bottom-nav" id="bottom-nav">           │
│     <button class="bottom-nav-item active"            │
│             data-panel="panel-home">                  │
│       <span class="bn-icon">🏠</span>                  │
│       <span class="bn-label">Home</span>              │
│     </button>                                         │
│     <button class="bottom-nav-item"                   │
│             data-panel="panel-crew">                  │
│       <span class="bn-icon">👥</span>                  │
│       <span class="bn-label">Crew</span>              │
│     </button>                                         │
│     <button class="bottom-nav-item"                   │
│             data-panel="panel-sdlc">                  │
│       <span class="bn-icon">🔧</span>                  │
│       <span class="bn-label">SDLC</span>              │
│     </button>                                         │
│     <button class="bottom-nav-item"                   │
│             data-panel="panel-more">                  │
│       <span class="bn-icon">📋</span>                  │
│       <span class="bn-label">More</span>              │
│     </button>                                         │
│   </nav>                                              │
├──────────────────────────────────────────────────────┤
│ JS handler:                                           │
│   document.querySelectorAll('.bottom-nav-item')       │
│     .forEach(function(btn) {                           │
│       btn.addEventListener('click', function() {       │
│         var panelId = this.dataset.panel;             │
│         showPanel(panelId);                           │
│       });                                             │
│     });                                               │
├──────────────────────────────────────────────────────┤
│ showPanel(panelId) contract:                          │
│   1. Remove .active from all .bottom-nav-item          │
│   2. Add .active to the clicked item                   │
│   3. Hide all .tab-panel (remove .active)              │
│   4. Show target panel (add .active)                   │
│   5. Update swipeState.currentPanel index               │
└──────────────────────────────────────────────────────┘
```

### 5.4 swipeHandler

```
┌──────────────────────────────────────────────────────┐
│ Component: swipeHandler                              │
│ Location:  index.html (inline JS)                     │
│ Type:     Event listeners on document                 │
├──────────────────────────────────────────────────────┤
│ State:                                                │
│   swipeState = { startX: number, startY: number,       │
│                  currentPanel: 0..3 }                  │
│   panelOrder = ['panel-home','panel-crew',             │
│                 'panel-sdlc','panel-more']              │
├──────────────────────────────────────────────────────┤
│ Events:                                               │
│   touchstart → record startX, startY                  │
│   touchend  → calculate delta, apply threshold         │
├──────────────────────────────────────────────────────┤
│ Thresholds:                                            │
│   Angle:     |ΔY| > |ΔX| × 0.577 → vertical scroll    │
│             (tan(30°) ≈ 0.577)                        │
│   Distance:  |ΔX| ≥ 50px → trigger swipe               │
│   Direction: ΔX < 0 → next panel, ΔX > 0 → prev panel │
├──────────────────────────────────────────────────────┤
│ Error state: Passive listeners — swipe gestures fail  │
│   silently if no panel exists at target index.         │
│   touch events are passive to not block scroll.        │
└──────────────────────────────────────────────────────┘
```

### 5.5 compactToggle

```
┌──────────────────────────────────────────────────────┐
│ Component: compactToggle                             │
│ Location:  index.html (inline JS)                     │
│ Type:     Toggle function + localStorage persistence  │
├──────────────────────────────────────────────────────┤
│ State:                                                │
│   compactMode: boolean (default false)                 │
│   Persisted to localStorage key "mc-compact-mode"      │
├──────────────────────────────────────────────────────┤
│ Functions:                                            │
│   toggleCompact() — flips compactMode, persists,      │
│                     toggles CSS class on #panel-home,  │
│                     re-renders Home panel.             │
│   compactGuard()  — if <768px, disable toggle with    │
│                     message "Compact mode — tablet+"   │
├──────────────────────────────────────────────────────┤
│ HTML toggle element:                                  │
│   <button id="compact-toggle"                          │
│           onclick="toggleCompact()"                    │
│           title="Toggle compact mode">▤</button>       │
├──────────────────────────────────────────────────────┤
│ CSS class:                                            │
│   .panel-home.compact-mode                            │
│     → reduces .glass-card padding to var(--space-2)   │
│     → hides .stat-card accent bars                    │
│     → switches from card layout to dense table layout  │
│     → disables backdrop-filter for performance         │
├──────────────────────────────────────────────────────┤
│ Error state: If localStorage is unavailable (private  │
│   browsing), state resets to false on each page load. │
│   Graceful degradation — toggle still works per-session.│
└──────────────────────────────────────────────────────┘
```

---

## §6 — Migration Plan

### 6.1 Deployment Order

The migration is executed in 6 sequential PRs. Each PR is self-contained and can be tested independently before merge.

```
PR #1 (Architecture)     → ARCHITECTURE.md only — no code changes
PR #2 (Bottom Nav)       → B1: CSS + HTML + JS for bottom nav
PR #3 (Unified Crew)     → B2: AgentCard + DataCard components, Crew/SDLC panels
PR #4 (SDLC Promotion)   → B3: Redesigned SDLC section, drill progress, PR feed
PR #5 (Consolidation)    → B4: Compact mode, v2 route removal, dashboard.html deletion
PR #6 (UX Polish)        → B5: Screenshots, swipe, pull-to-refresh
```

### 6.2 server.py Route Change Order

Routes must change in a specific order to avoid breaking the running dashboard:

| Step | Change | When | Rationale |
|------|--------|------|-----------|
| 1 | Keep all routes as-is | PRs #2–#4 | Dashboard continues serving both v1 and v2 during transition |
| 2 | Remove `/v2` → 301 to `/` | PR #5 | Only after compact mode is fully implemented and tested |
| 3 | Remove `build_summary()` | PR #5 | Rewrite `/api/summary` to aggregate individual endpoints first |
| 4 | Remove `dashboard.html` auto-generation | PR #5 | After `/v2` redirect is in place |
| 5 | Delete `dashboard.html` file | PR #5 | Last step — after all references removed |

### 6.3 When dashboard.html Is Safe to Delete

**Preconditions:**

1. ✓ Compact mode toggle implemented and tested in PR #5
2. ✓ All v2 panels (Gateway, Logs, Sessions, Kanban, Messages) render correctly in compact mode
3. ✓ `/v2` route returns 301 redirect to `/`
4. ✓ `/api/summary` still returns valid JSON (via rewritten function)
5. ✓ `refresh.js` v2 connector tested against new `/api/summary`
6. ✓ No 404 errors for `/dashboard.html` in server logs for 24h

**Verification checklist:**

- [ ] Curl `http://127.0.0.1:51763/v2` → returns 301 with Location: `/`
- [ ] Curl `http://127.0.0.1:51763/api/summary` → returns valid JSON with health, gateway, sessions, messages, kanban, logs
- [ ] Dashboard loads at `/` with all panels functional
- [ ] Compact mode toggle shows all v2 panels
- [ ] `grep -r "dashboard.html" src/` returns no results (except in ARCHITECTURE.md)

### 6.4 Backup Verification

Before any destructive changes (PR #5 consolidation):

```bash
# 1. Create a backup branch
git checkout -b backup/pre-consolidation
git push origin backup/pre-consolidation

# 2. Snapshot current server state
cp src/dashboard.html /tmp/dashboard.html.bak
cp src/server.py /tmp/server.py.bak

# 3. Record current API responses
curl -s http://127.0.0.1:51763/api/summary > /tmp/api-summary-before.json
curl -s http://127.0.0.1:51763/api/snapshot > /tmp/api-snapshot-before.json

# 4. Verify backups exist
ls -la /tmp/dashboard.html.bak /tmp/server.py.bak /tmp/api-summary-before.json
```

### 6.5 Rollback Procedure

If consolidation causes issues:

```bash
# Immediate rollback (restore from backups)
cp /tmp/server.py.bak src/server.py
cp /tmp/dashboard.html.bak src/dashboard.html

# Restart server
kill $(pgrep -f 'python3 server.py')
cd src && python3 server.py &

# Verify
curl -s http://127.0.0.1:51763/v2 | head -5   # should serve dashboard.html
curl -s http://127.0.0.1:51763/api/summary | python3 -m json.tool | head -10

# Git rollback
git checkout backup/pre-consolidation
git checkout -b rollback/consolidation-failed
git push origin rollback/consolidation-failed
```

### 6.6 Endpoint Stability Contract

During all phases, these endpoints MUST remain available and return valid JSON:

| Endpoint | Guarantee |
|----------|-----------|
| `/api/snapshot` | Unchanged throughout (v1 dashboard primary data source) |
| `/api/summary` | Preserved (rewritten internally in PR #5 but output shape unchanged) |
| `/api/agents` | Unchanged |
| `/api/system` | Unchanged |
| `/api/sdlc/*` | Unchanged (SDLC data unaffected by consolidation) |
| `/events` | Unchanged (SSE ticker unchanged) |

### 6.7 Testing Gates Between PRs

After each PR merge, verify:

1. **Server starts** (`python3 server.py` — no import errors)
2. **Smoke test endpoints:** `curl localhost:51763/api/health`
3. **Structural screenshot captured** (at 360px and 768px)
4. **No 5xx errors** in server output (check stderr for tracebacks)
5. **Drill #2 features preserved:** refresh.js, SSE, diff-patch, 5 breakpoints

---

## Appendix A: File Size Targets

| File | Current | Target | Delta |
|------|---------|--------|-------|
| `index.html` | 1892 lines (92KB) | ~1400 lines | −492 lines (remove hamburger, refactor tabs to panels) |
| `tokens.css` | ~11KB | ~14KB | +3KB (bottom nav, card CSS, compact mode) |
| `components.js` | 249 lines (13KB) | ~350 lines | +100 lines (AgentCard, DataCard) |
| `server.py` | 1393 lines (60KB) | <1300 lines (~55KB) | −100 lines (v2 route, build_summary, dashboard auto-gen) |
| `dashboard.html` | 102 lines (11KB) | **DELETED** | −102 lines |
| `scripts/structural-screenshot.py` | — | ~100 lines | New file |
| `ARCHITECTURE.md` | — | This document | New file |

---

## Appendix B: Current State Reference

### Existing Components (components.js)
- `GlassCard(props)` — frosted glass container
- `Badge(props)` — generic label badge
- `StatusBadge(props)` — semantic colored badge
- `StatCard(props)` — metric display
- `DataTable(props)` — array-of-arrays table
- `PulseDot(props)` — animated status indicator
- `Timestamp(props)` — smart relative time display
- `ProgressBar(props)` — horizontal fill bar
- `ThinBar(props)` — vertical bar sparkline
- `DonutChart(props)` — conic-gradient ring
- `DataPath(props)` — diff-patch targeting wrapper

### Existing API Endpoints
- `/api/snapshot` — full v1 dashboard data
- `/api/summary` — v2 dashboard data (consumed by build_summary)
- `/api/health`, `/api/system`, `/api/agents`, `/api/gateway`
- `/api/sessions`, `/api/messages`, `/api/kanban`, `/api/logs`
- `/api/sdlc/projects`, `/api/sdlc/activity`, `/api/sdlc/content`, `/api/sdlc/reviews`
- `/api/tools`, `/api/health-score`, `/api/content`, `/api/content/get`
- `/api/board`, `/api/board/create`, `/api/board/update`, `/api/board/delete`
- `/api/cron/health`, `/api/harness`
- `/events` — SSE live updates

### Existing Breakpoints (preserved from Drill #2)
| Breakpoint | Behavior |
|------------|----------|
| 360px | Mobile portrait — hamburger menu (to be replaced by bottom nav) |
| 600px | Tablet small — hamburger still (to be replaced by bottom nav) |
| 768px | Tablet landscape — top tabs appear (bottom nav disappears) |
| 1024px | Desktop small — full layout |
| 1440px | Desktop large — max-width container |
