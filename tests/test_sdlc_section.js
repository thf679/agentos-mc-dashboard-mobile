// test_sdlc_section.js — Drill #3 B3 test suite
// Tests SDLC hero stats, drill progress, sub-view tabs
var passed = 0, failed = 0;
function assert(cond, msg) { if (cond) { passed++; } else { failed++; console.error("  ❌ " + msg); } }

// ══════════════════════════════════════════
// Test 1: SDLC hero stats render
// ══════════════════════════════════════════
(function() {
  console.log("\n🏗️ Test 1: SDLC hero stats");

  var heroCards = document.querySelectorAll(".sdlc-hero-card");
  if (heroCards.length === 0) {
    console.warn("  ⚠️ No sdlc-hero-card in DOM (SDLC panel not loaded).");
    return;
  }

  assert(heroCards.length === 4, "4 hero stat cards rendered (found " + heroCards.length + ")");

  var labels = Array.from(document.querySelectorAll(".sdlc-hero-label"));
  var labelTexts = labels.map(function(l) { return l.textContent; });
  assert(labelTexts.some(function(t) { return t.indexOf("Active") !== -1; }), "Active Projects stat present");
  assert(labelTexts.some(function(t) { return t.indexOf("PR") !== -1; }), "Open PRs stat present");
  assert(labelTexts.some(function(t) { return t.indexOf("Drill") !== -1 || t.indexOf("Task") !== -1; }), "Drill Tasks stat present");
  assert(labelTexts.some(function(t) { return t.indexOf("Phase") !== -1; }), "Current Phase stat present");

  // Each hero card should have a number
  var nums = document.querySelectorAll(".sdlc-hero-num");
  assert(nums.length === 4, "4 hero numbers rendered");
})();

// ══════════════════════════════════════════
// Test 2: Drill progress card
// ══════════════════════════════════════════
(function() {
  console.log("\n🏗️ Test 2: Drill progress card");

  var drillCard = document.querySelector(".drill-progress-card");
  if (!drillCard) {
    console.warn("  ⚠️ No drill-progress-card in DOM.");
    return;
  }

  var phasePills = drillCard.querySelectorAll(".drill-phase");
  assert(phasePills.length >= 5, "5 phase pills (A-E) rendered (found " + phasePills.length + ")");

  // Progress bar exists and width is a percentage
  var bar = drillCard.querySelector(".drill-bar-fill");
  assert(bar !== null, "Progress bar fill element exists");
  if (bar) {
    var w = bar.style.width;
    assert(w.indexOf("%") !== -1, "Progress bar width uses percentage (got: " + w + ")");
  }
})();

// ══════════════════════════════════════════
// Test 3: Sub-view tabs
// ══════════════════════════════════════════
(function() {
  console.log("\n🏗️ Test 3: SDLC sub-view tabs");

  var subtabs = document.querySelectorAll("[data-sdlc-sub]");
  if (subtabs.length === 0) {
    console.warn("  ⚠️ No data-sdlc-sub elements in DOM.");
    return;
  }

  assert(subtabs.length === 3, "3 sub-tabs present (Projects, Tasks, Activity)");

  var labels = Array.from(subtabs).map(function(s) { return s.textContent.trim(); });
  assert(labels.indexOf("Projects") !== -1, "Projects tab present");
  assert(labels.indexOf("Tasks") !== -1, "Tasks tab present");
  assert(labels.indexOf("Activity") !== -1, "Activity tab present");

  // Click on Tasks
  var tasksTab = document.querySelector('[data-sdlc-sub="tasks"]');
  if (tasksTab) {
    tasksTab.click();
    assert(tasksTab.classList.contains("active"), "Tasks tab gets active on click");
    // Projects should lose active
    var projTab = document.querySelector('[data-sdlc-sub="projects"]');
    if (projTab) {
      assert(!projTab.classList.contains("active"), "Projects tab loses active when Tasks clicked");
    }
  }

  // Sub-view containers exist
  var views = ["sdlc-sub-projects", "sdlc-sub-tasks", "sdlc-sub-activity"];
  for (var i = 0; i < views.length; i++) {
    assert(document.getElementById(views[i]) !== null, "Sub-view container #" + views[i] + " exists");
  }
})();

// ══════════════════════════════════════════
// Test 4: Per-repo cards with health bars
// ══════════════════════════════════════════
(function() {
  console.log("\n🏗️ Test 4: Repo health bars");

  var repoCards = document.querySelectorAll(".sdlc-repo-card");
  if (repoCards.length === 0) {
    console.warn("  ⚠️ No sdlc-repo-card in DOM.");
    return;
  }

  assert(repoCards.length >= 1, "At least 1 repo card rendered");

  var healthBars = document.querySelectorAll(".sdlc-health-bar");
  assert(healthBars.length >= 1, "Health bars present on repo cards");

  // Health bar fill should have green/amber/red class
  var fills = document.querySelectorAll(".sdlc-health-fill");
  if (fills.length > 0) {
    var hasColor = false;
    for (var i = 0; i < fills.length; i++) {
      if (fills[i].classList.contains("green") || fills[i].classList.contains("amber") || fills[i].classList.contains("red")) {
        hasColor = true;
      }
    }
    assert(hasColor, "Health bar fills have color class (green/amber/red)");
  }
})();

// ══════════════════════════════════════════
// Test 5: PR activity feed
// ══════════════════════════════════════════
(function() {
  console.log("\n🏗️ Test 5: PR activity feed");

  var activityItems = document.querySelectorAll(".sdlc-activity-item");
  // Activity items appear in both the PR feed and the activity sub-view
  // — just verify they exist
  if (activityItems.length === 0) {
    console.warn("  ⚠️ No sdlc-activity-item in DOM.");
    return;
  }

  assert(activityItems.length >= 1, "Activity items rendered (found " + activityItems.length + ")");

  // Each item should have repo name, title, state, time
  var repoSpans = document.querySelectorAll(".sdlc-activity-repo");
  assert(repoSpans.length >= 1, "Activity items have repo labels");
})();

console.log("\n─── sdlc_section results: " + passed + "/" + (passed + failed) + " passed ───");
if (failed > 0) process.exit(1);
