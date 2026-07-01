// test_cards.js — Drill #3 B2 test suite
// Tests AgentCard factory, DataCard factory, filter pills
// Run standalone via: node test_cards.js (requires AgentCard in scope)

var passed = 0, failed = 0;
function assert(cond, msg) { if (cond) { passed++; } else { failed++; console.error("  ❌ " + msg); } }

function checkContains(html, needle, msg) {
  assert(html.indexOf(needle) !== -1, msg + " (found '" + needle + "')");
}

function checkNotContains(html, needle, msg) {
  assert(html.indexOf(needle) === -1, msg + " (absent '" + needle + "')");
}

// ══════════════════════════════════════════
// Test 1: AgentCard factory — normal input
// ══════════════════════════════════════════
(function() {
  console.log("\n🧑‍💻 Test 1: AgentCard factory — valid input");

  if (typeof AgentCard !== "function") {
    console.warn("  ⚠️ AgentCard not in scope (browser-only). Skipping render tests.");
    return;
  }

  var card = AgentCard({
    name: "Tester",
    role: "tester",
    crew: "sdlc",
    status: "active",
    model: "deepseek-v4-pro",
    last_task: "Wrote integration tests for auth",
    last_task_time: "2026-07-01T12:00:00Z",
    dispatch_cmd: "hermes chat --provider deepseek -s sdlc-tester"
  });

  assert(typeof card === "string", "AgentCard returns a string");
  assert(card.length > 50, "AgentCard HTML is substantial (>50 chars)");

  checkContains(card, "agent-card", "Contains agent-card class");
  checkContains(card, "Tester", "Renders agent name");
  checkContains(card, "deepseek", "Renders model name");
  checkContains(card, "active", "Renders status");
  checkContains(card, "Wrote integration tests", "Renders last task text");

  // Status dot should have a color
  checkContains(card, "background:", "Status dot has inline background style");
})();

// ══════════════════════════════════════════
// Test 2: AgentCard — empty/null input
// ══════════════════════════════════════════
(function() {
  console.log("\n🧑‍💻 Test 2: AgentCard — edge cases");

  if (typeof AgentCard !== "function") return;

  // Empty object
  var empty = AgentCard({});
  assert(typeof empty === "string", "AgentCard({}) returns string");
  assert(empty.indexOf("undefined") === -1, "AgentCard({}) produces no 'undefined' in output");

  // Missing fields
  var partial = AgentCard({ name: "Ghost", role: "unknown", status: "inactive" });
  checkContains(partial, "Ghost", "Renders name even with missing fields");
  checkContains(partial, "inactive", "Renders status even with missing fields");

  // Null handling — should not crash
  try {
    var nullCard = AgentCard(null);
    assert(true, "AgentCard(null) does not throw");
  } catch(e) {
    assert(false, "AgentCard(null) threw: " + e.message);
  }
})();

// ══════════════════════════════════════════
// Test 3: Filter pills (MC/SDLC)
// ══════════════════════════════════════════
(function() {
  console.log("\n🧑‍💻 Test 3: Crew filter pills");

  var pills = document.querySelectorAll(".crew-filter-pill");
  if (pills.length === 0) {
    console.warn("  ⚠️ No crew-filter-pill elements in DOM. Skipping.");
    return;
  }

  assert(pills.length === 3, "3 filter pills present (All, MC, SDLC)");

  var labels = Array.from(pills).map(function(p) { return p.textContent.trim(); });
  assert(labels[0] === "All" || labels[0].indexOf("All") !== -1, "First pill is All");
  assert(labels[1].indexOf("Mission") !== -1 || labels[1].indexOf("MC") !== -1, "Second pill is Mission Control");
  assert(labels[2].indexOf("SDLC") !== -1, "Third pill is SDLC");

  // Click SDLC pill
  pills[2].click();
  assert(pills[2].classList.contains("active"), "SDLC pill gets active class on click");
  assert(!pills[0].classList.contains("active"), "All pill loses active class");
})();

// ══════════════════════════════════════════
// Test 4: 9 agent cards rendered
// ══════════════════════════════════════════
(function() {
  console.log("\n🧑‍💻 Test 4: Agent cards in Crew panel");

  var crewPanel = document.getElementById("panel-agents");
  if (!crewPanel) {
    console.warn("  ⚠️ No panel-agents in DOM. Skipping.");
    return;
  }

  var cards = crewPanel.querySelectorAll(".agent-card");
  // 9 agents: Orch, Analyst, Writer, Marketer, Coder, Architect, Reviewer, Tester, DevOps
  assert(cards.length >= 5, "At least 5 agent cards rendered (found " + cards.length + ")");
  if (cards.length === 9) {
    assert(true, "✅ All 9 agent cards rendered");
  }

  // Each card should have a status indicator
  var dots = crewPanel.querySelectorAll(".agent-card-status-dot");
  assert(dots.length >= cards.length, "Each card has a status dot");
})();

// ══════════════════════════════════════════
// Test 5: DataCard component
// ══════════════════════════════════════════
(function() {
  console.log("\n🧑‍💻 Test 5: DataCard component");

  if (typeof DataCard !== "function") {
    console.warn("  ⚠️ DataCard not in scope. Skipping.");
    return;
  }

  var card = DataCard(
    { name: "repo-005", status: "active", prs: 3 },
    ["name", "status", "prs"]
  );
  assert(typeof card === "string", "DataCard returns string");
  checkContains(card, "repo-005", "DataCard renders row value");

  var emptyCard = DataCard({}, ["name"]);
  assert(typeof emptyCard === "string", "DataCard with empty row returns string");
  assert(emptyCard.indexOf("undefined") === -1, "No undefined in empty DataCard");
})();

console.log("\n─── cards results: " + passed + "/" + (passed + failed) + " passed ───");
if (failed > 0) process.exit(1);
