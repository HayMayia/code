/* ============================================================
   Day 01 · app.js — flashcards, quiz, games, timer, progress
   ============================================================ */
(function () {
"use strict";

const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const D  = window.DAY1;

/* ---------- persistence ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("d1_"+k)) ?? d; } catch { return d; } },
  set(k, v) {
    try { localStorage.setItem("d1_"+k, JSON.stringify(v)); } catch {}
    // mirror to cloud if signed in (auth.js debounces the actual write)
    if (window.AUTH && window.AUTH.ready && window.AUTH.user) {
      window.AUTH.push(snapshotProgress());
    }
  }
};
function snapshotProgress() {
  const keys = ["xp","read","fcKnown","quizBest","bug80","matchDone","pred80","pomoSessions"];
  const o = {};
  keys.forEach(k => { o[k] = store.get(k, null); });
  return o;
}
window.APP_TOAST = toast;

/* ---------- toast ---------- */
let toastT;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------- XP ---------- */
let xp = store.get("xp", 0);
function renderXP() { $("#xpValue").textContent = xp; }
function addXP(n, why) {
  xp += n; store.set("xp", xp); renderXP();
  if (why) toast(`+${n} XP — ${why}`);
}
renderXP();

/* ---------- theme ---------- */
const savedTheme = store.get("theme", "dark");
document.documentElement.dataset.theme = savedTheme;
$("#themeIcon").textContent = savedTheme === "dark" ? "☀️" : "🌙";
$("#themeToggle").addEventListener("click", () => {
  const cur = document.documentElement.dataset.theme;
  const next = cur === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  store.set("theme", next);
  $("#themeIcon").textContent = next === "dark" ? "☀️" : "🌙";
});

/* ---------- color scheme ---------- */
const savedScheme = store.get("scheme", "aurora");
document.documentElement.dataset.scheme = savedScheme;
$$(".scheme-dot").forEach(d => d.classList.toggle("active", d.dataset.scheme === savedScheme));
$$(".scheme-dot").forEach(dot => {
  dot.addEventListener("click", () => {
    const s = dot.dataset.scheme;
    document.documentElement.dataset.scheme = s;
    store.set("scheme", s);
    $$(".scheme-dot").forEach(d => d.classList.toggle("active", d === dot));
    toast(`Palette: ${s.charAt(0).toUpperCase() + s.slice(1)}`);
  });
});

/* ---------- nav ---------- */
const hamburger = $("#hamburger");
const navLinks = $("#navLinks");
hamburger.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.addEventListener("click", e => { if (e.target.tagName === "A") navLinks.classList.remove("open"); });

const sections = $$("main section[id]");
const navAnchors = $$(".nav-links a");
function onScroll() {
  const h = document.documentElement;
  const pct = h.scrollTop / (h.scrollHeight - h.clientHeight);
  $("#scrollProgress").style.width = (pct * 100) + "%";
  let cur = "";
  for (const s of sections) {
    if (s.getBoundingClientRect().top <= 120) cur = s.id;
  }
  navAnchors.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- video TOC seek (data-t = seconds) ---------- */
const video = $("#lessonVideo");
$$("#videoToc li").forEach(li => {
  li.addEventListener("click", () => {
    const t = parseFloat(li.dataset.t);
    if (video.duration) {
      video.currentTime = Math.min(t, video.duration - 0.5);
      video.play();
    }
  });
});

/* ---------- lesson: fetch + render markdown ---------- */
const lessonEl = $("#lessonContent");
fetch("DAY1.md")
  .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(md => {
    lessonEl.innerHTML = window.marked.parse(md);
    initLessonProgress();
  })
  .catch(() => {
    lessonEl.innerHTML = '<p class="lesson-loading">Couldn\'t auto-load the lesson. <a href="DAY1.md">Open DAY1.md</a> directly.</p>';
  });

function initLessonProgress() {
  const bar = $("#lessonBar");
  const label = $("#lessonLabel");
  const wrap = $("#lesson");
  function upd() {
    const r = wrap.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const done = Math.min(Math.max(-r.top, 0), Math.max(total, 1));
    const pct = total > 0 ? Math.round((done / total) * 100) : (r.top < 0 ? 100 : 0);
    bar.style.width = pct + "%";
    label.textContent = pct + "% read";
  }
  window.addEventListener("scroll", upd, { passive: true });
  upd();
}

const readBtn = $("#markReadBtn");
if (store.get("read", false)) {
  readBtn.textContent = "✅ Already marked read";
  readBtn.disabled = true;
}
readBtn.addEventListener("click", () => {
  store.set("read", true);
  readBtn.textContent = "✅ Already marked read";
  readBtn.disabled = true;
  addXP(25, "lesson marked as read");
});

/* ---------- flashcards ---------- */
const FC = D.flashcards;
let fcIdx = 0;
const fcKnown = new Set(store.get("fcKnown", []));

const flashcard = $("#flashcard");
const flashInner = $("#flashInner");
$("#flashTotal").textContent = FC.length;

function renderDots() {
  const box = $("#flashDots");
  box.innerHTML = "";
  FC.forEach((_, i) => {
    const d = document.createElement("span");
    d.className = "flash-dot" + (i === fcIdx ? " active" : "") + (fcKnown.has(i) ? " known" : "");
    d.addEventListener("click", () => { fcIdx = i; renderCard(); });
    box.appendChild(d);
  });
}
function renderCard() {
  const c = FC[fcIdx];
  flashcard.classList.remove("flipped");
  setTimeout(() => {
    $("#flashTag").textContent = c.tag;
    $("#flashTagBack").textContent = c.tagBack;
    $("#flashFront").textContent = c.front;
    $("#flashBack").textContent = c.back;
    $("#flashIndex").textContent = fcIdx + 1;
    $("#flashKnown").textContent = `✓ ${fcKnown.size} known`;
    renderDots();
  }, flashcard.classList.contains("flipped") ? 250 : 0);
  // ensure update even if not flipped
  $("#flashIndex").textContent = fcIdx + 1;
  $("#flashKnown").textContent = `✓ ${fcKnown.size} known`;
  renderDots();
}
flashcard.addEventListener("click", () => flashcard.classList.toggle("flipped"));
$("#flashPrev").addEventListener("click", () => { fcIdx = (fcIdx - 1 + FC.length) % FC.length; renderCard(); });
$("#flashNext").addEventListener("click", () => { fcIdx = (fcIdx + 1) % FC.length; renderCard(); });
$("#flashKnow").addEventListener("click", () => {
  const firstTime = !fcKnown.has(fcIdx);
  fcKnown.add(fcIdx);
  store.set("fcKnown", [...fcKnown]);
  if (firstTime) addXP(3, "card marked known");
  fcIdx = (fcIdx + 1) % FC.length;
  renderCard();
});
document.addEventListener("keydown", e => {
  if (!isSectionVisible("flashcards")) return;
  if (e.key === "ArrowLeft") $("#flashPrev").click();
  if (e.key === "ArrowRight") $("#flashNext").click();
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); flashcard.classList.toggle("flipped"); }
});
function isSectionVisible(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}
renderCard();

/* ---------- quiz ---------- */
const Q = D.quiz;
let qIdx = 0, qScore = 0, qAnswered = false;
const quizDone = store.get("quizBest", null);

function renderQuiz() {
  const shell = $("#quizShell");
  if (qIdx >= Q.length) return renderQuizResult();
  const item = Q[qIdx];
  qAnswered = false;
  const pct = Math.round((qIdx / Q.length) * 100);
  shell.innerHTML = `
    <div class="quiz-top">
      <span class="quiz-progress-text">Question ${qIdx + 1} of ${Q.length}</span>
      <span class="quiz-progress-text">Score: ${qScore}</span>
    </div>
    <div class="quiz-bar"><div class="quiz-bar-fill" style="width:${pct}%"></div></div>
    <div class="quiz-q">${item.q}</div>
    <div class="quiz-options">
      ${item.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${o}</button>`).join("")}
    </div>
    <div class="quiz-explain" id="quizExplain" hidden></div>
    <div class="quiz-next"><button class="btn btn-primary" id="quizNext" hidden>${qIdx === Q.length - 1 ? "See results →" : "Next question →"}</button></div>
  `;
  $$(".quiz-opt", shell).forEach(btn => {
    btn.addEventListener("click", () => {
      if (qAnswered) return;
      qAnswered = true;
      const i = +btn.dataset.i;
      const ok = i === item.answer;
      if (ok) qScore++;
      $$(".quiz-opt", shell).forEach((b, bi) => {
        b.disabled = true;
        if (bi === item.answer) b.classList.add("correct", bi === i ? "" : "reveal");
        else if (bi === i) b.classList.add("wrong");
      });
      const ex = $("#quizExplain");
      ex.hidden = false;
      ex.innerHTML = (ok ? "<strong>✅ Correct!</strong> " : "<strong>❌ Not quite.</strong> ") + item.explain;
      $("#quizNext").hidden = false;
    });
  });
  $("#quizNext").addEventListener("click", () => { qIdx++; renderQuiz(); });
}

function renderQuizResult() {
  const pct = Math.round((qScore / Q.length) * 100);
  const best = Math.max(pct, quizDone ?? 0);
  store.set("quizBest", best);
  const passed = pct >= 80;
  if (passed && (!quizDone || quizDone < 80)) addXP(40, "quiz passed with 80%+");
  else addXP(10, "quiz completed");
  if (passed) unlockBadge();
  $("#quizShell").innerHTML = `
    <div class="quiz-result">
      <div class="quiz-score-ring" style="--pct:${pct}">
        <div class="quiz-score-num">${pct}%</div>
        <div class="quiz-score-lbl">${qScore}/${Q.length} correct</div>
      </div>
      <h3>${pct === 100 ? "🏆 Perfect score!" : pct >= 80 ? "🎉 Day 1 badge unlocked!" : pct >= 60 ? "👍 Good effort!" : "📚 Keep reviewing!"}</h3>
      <p>${pct >= 80
        ? "You've mastered Day 1's material. Review the flashcards once more and come back tomorrow for Day 2."
        : "Re-read the Great Syntax Divide below, flip the flashcards you missed, then try again — you've got this."}</p>
      <button class="btn btn-primary" id="quizRetry">↺ Retake quiz</button>
    </div>
  `;
  $("#quizRetry").addEventListener("click", () => { qIdx = 0; qScore = 0; renderQuiz(); });
}
renderQuiz();

/* ---------- cloud sync (called by auth.js after sign-in) ---------- */
window.APP_SYNC = {
  applyRemote(remote) {
    if (!remote || typeof remote !== "object") return;
    // numeric/max fields
    ["xp","quizBest","pomoSessions"].forEach(k => {
      if (typeof remote[k] === "number" && remote[k] > store.get(k, 0)) store.set(k, remote[k]);
    });
    // booleans: OR
    ["read","bug80","matchDone","pred80"].forEach(k => {
      if (remote[k]) store.set(k, true);
    });
    // fcKnown: union
    const localKnown = new Set(store.get("fcKnown", []));
    (Array.isArray(remote.fcKnown) ? remote.fcKnown : []).forEach(i => localKnown.add(i));
    store.set("fcKnown", [...localKnown]);
    // refresh UI pieces
    renderXP();
    if (store.get("read", false)) {
      const rb = $("#markReadBtn");
      rb.textContent = "✅ Already marked read";
      rb.disabled = true;
    }
    if ((store.get("quizBest", null) ?? 0) >= 80) unlockBadge();
    // flashcards known count
    $("#flashKnown").textContent = `✓ ${store.get("fcKnown", []).length} known`;
    toast("☁️ Progress merged from your account");
  }
};

/* ---------- badge ---------- */
function unlockBadge() {
  const b = $("#badgeBox");
  b.classList.remove("locked");
  b.classList.add("unlocked");
  b.textContent = "🏅 Day 1 Badge UNLOCKED — C++ meets Python!";
}
if ((quizDone ?? 0) >= 80) unlockBadge();

/* ---------- game tabs ---------- */
$$(".game-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    $$(".game-tab").forEach(t => t.classList.remove("active"));
    $$(".game-panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    $("#game-" + tab.dataset.game).classList.add("active");
  });
});

/* ---------- Bug Hunter ---------- */
let bugIdx, bugScore, bugLocked;
$("#bugMax").textContent = D.bugRounds.length;
function bugStart() {
  bugIdx = 0; bugScore = 0; bugLocked = false;
  $("#bugScore").textContent = "0";
  bugRender();
}
function bugRender() {
  bugLocked = false;
  $("#bugNext").hidden = true;
  $("#bugFeedback").textContent = "";
  $("#bugFeedback").className = "bug-feedback";
  const r = D.bugRounds[bugIdx];
  const box = $("#bugCode");
  box.innerHTML = "";
  const label = document.createElement("div");
  label.style.cssText = "width:100%;font-size:.72rem;color:#9aa3bd;margin-bottom:10px;letter-spacing:.1em;text-transform:uppercase;font-family:Inter,sans-serif";
  label.textContent = r.line;
  box.appendChild(label);
  r.tokens.forEach((tok, i) => {
    const s = document.createElement("span");
    s.className = "bug-tok";
    s.textContent = tok;
    s.addEventListener("click", () => bugPick(i, s));
    box.appendChild(s);
  });
}
function bugPick(i, el) {
  if (bugLocked) return;
  bugLocked = true;
  const r = D.bugRounds[bugIdx];
  const toks = $$(".bug-tok", $("#bugCode"));
  const ok = i === r.bug;
  if (ok) {
    bugScore++;
    $("#bugScore").textContent = bugScore;
    el.classList.add("picked-right");
    $("#bugFeedback").className = "bug-feedback good";
    $("#bugFeedback").innerHTML = `<strong>✅ Nice catch!</strong> ${r.why}`;
  } else {
    el.classList.add("picked-wrong");
    toks[r.bug].classList.add("reveal-bug");
    $("#bugFeedback").className = "bug-feedback bad";
    $("#bugFeedback").innerHTML = `<strong>❌ Look closer.</strong> The C++ habit here is <code>${r.tokens[r.bug]}</code>. ${r.why}`;
  }
  toks.forEach((t, ti) => { if (ti !== i && ti !== r.bug) t.classList.add("dimmed"); });
  $("#bugNext").hidden = false;
  $("#bugNext").textContent = bugIdx === D.bugRounds.length - 1 ? "See score →" : "Next round →";
}
$("#bugNext").addEventListener("click", () => {
  bugIdx++;
  if (bugIdx >= D.bugRounds.length) {
    const pct = Math.round((bugScore / D.bugRounds.length) * 100);
    $("#bugCode").innerHTML = `<div style="font-family:Inter,sans-serif">
      <div style="font-size:2rem;font-weight:800">${bugScore}/${D.bugRounds.length}</div>
      <div style="color:#9aa3bd">${pct >= 80 ? "🎉 Bug hunter rank: S — habits broken!" : "Good hunt — restart to beat your score."}</div>
    </div>`;
    $("#bugFeedback").textContent = "";
    $("#bugNext").hidden = true;
    if (pct >= 80 && !store.get("bug80", false)) {
      store.set("bug80", true);
      addXP(20, "Bug Hunter 80%+");
    } else if (pct >= 80) addXP(5, "Bug Hunter replay");
  } else bugRender();
});
$("#bugRestart").addEventListener("click", bugStart);
bugStart();

/* ---------- Syntax Match ---------- */
let matchSel = null, matchDone = 0;
$("#matchMax").textContent = D.matchPairs.length;
function matchStart() {
  matchSel = null; matchDone = 0;
  $("#matchScore").textContent = "0";
  const pairs = [...D.matchPairs];
  const left = pairs.map((p, i) => ({ text: p.cpp, id: i }));
  const right = pairs.map((p, i) => ({ text: p.py, id: i }));
  shuffle(left); shuffle(right);
  const L = $("#matchLeft"), R = $("#matchRight");
  L.innerHTML = ""; R.innerHTML = "";
  left.forEach(o => L.appendChild(mkTile(o, "left")));
  right.forEach(o => R.appendChild(mkTile(o, "right")));
}
function mkTile(o, side) {
  const b = document.createElement("button");
  b.className = "match-tile";
  b.textContent = o.text;
  b.dataset.id = o.id;
  b.dataset.side = side;
  b.addEventListener("click", () => matchClick(b, o));
  return b;
}
function matchClick(el, o) {
  if (el.classList.contains("matched")) return;
  if (!matchSel) {
    matchSel = el;
    el.classList.add("selected");
    return;
  }
  if (matchSel === el) { el.classList.remove("selected"); matchSel = null; return; }
  if (matchSel.dataset.side === el.dataset.side) {
    matchSel.classList.remove("selected");
    matchSel = el;
    el.classList.add("selected");
    return;
  }
  const a = matchSel, b = el;
  if (a.dataset.id === b.dataset.id) {
    a.classList.remove("selected");
    a.classList.add("matched"); b.classList.add("matched");
    a.disabled = true; b.disabled = true;
    matchDone++;
    $("#matchScore").textContent = matchDone;
    matchSel = null;
    if (matchDone === D.matchPairs.length) {
      if (!store.get("matchDone", false)) {
        store.set("matchDone", true);
        addXP(20, "all pairs matched");
      } else addXP(5, "pairs replayed");
      toast("🔗 Perfect match — all pairs found!");
    }
  } else {
    a.classList.add("shake"); b.classList.add("shake");
    const sa = a, sb = b;
    setTimeout(() => {
      sa.classList.remove("shake", "selected");
      sb.classList.remove("shake");
    }, 400);
    matchSel = null;
  }
}
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
$("#matchRestart").addEventListener("click", matchStart);
matchStart();

/* ---------- Predict the Output ---------- */
let pIdx, pScore, pLocked;
$("#predictMax").textContent = D.predictRounds.length;
function pStart() { pIdx = 0; pScore = 0; pLocked = false; $("#predictScore").textContent = "0"; pRender(); }
function pRender() {
  pLocked = false;
  $("#predictNext").hidden = true;
  const r = D.predictRounds[pIdx];
  const body = $("#predictBody");
  body.innerHTML = `
    <div class="predict-code">${escapeHtml(r.code)}</div>
    <div class="predict-opts">
      ${r.options.map((o, i) => `<button class="predict-opt" data-i="${i}">${escapeHtml(o)}</button>`).join("")}
    </div>
    <div class="predict-feedback" id="predictFeedback"></div>
  `;
  $$(".predict-opt", body).forEach(btn => {
    btn.addEventListener("click", () => {
      if (pLocked) return;
      pLocked = true;
      const i = +btn.dataset.i;
      const ok = i === r.answer;
      if (ok) pScore++;
      $("#predictScore").textContent = pScore;
      $$(".predict-opt", body).forEach((b, bi) => {
        b.disabled = true;
        if (bi === r.answer) b.classList.add("correct");
        else if (bi === i) b.classList.add("wrong");
      });
      $("#predictFeedback").innerHTML = (ok ? "<strong>✅ Correct!</strong> " : "<strong>❌ Nope.</strong> ") + r.why;
      $("#predictNext").hidden = false;
      $("#predictNext").textContent = pIdx === D.predictRounds.length - 1 ? "See score →" : "Next →";
    });
  });
}
$("#predictNext").addEventListener("click", () => {
  pIdx++;
  if (pIdx >= D.predictRounds.length) {
    const pct = Math.round((pScore / D.predictRounds.length) * 100);
    $("#predictBody").innerHTML = `
      <div class="quiz-result">
        <div class="quiz-score-ring" style="--pct:${pct}">
          <div class="quiz-score-num">${pct}%</div>
          <div class="quiz-score-lbl">${pScore}/${D.predictRounds.length}</div>
        </div>
        <h3>${pct >= 80 ? "🔮 Mental compiler: sharp!" : "🧠 Run it on paper next time!"}</h3>
        <p>${pct >= 80 ? "You can trace Python in your head. Day 2 will feel easy." : "Trace line by line — write each variable's value as it changes."}</p>
        <button class="btn btn-primary" id="predictRetry">↺ Play again</button>
      </div>`;
    $("#predictNext").hidden = true;
    $("#predictRetry").addEventListener("click", pStart);
    if (pct >= 80 && !store.get("pred80", false)) {
      store.set("pred80", true);
      addXP(15, "Predict-the-Output 80%+");
    } else if (pct >= 80) addXP(4, "prediction replay");
  } else pRender();
});
$("#predictRestart").addEventListener("click", pStart);
pStart();

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ---------- cheat sheet ---------- */
$("#cheatBody").innerHTML = D.cheat
  .map(row => `<tr>${row.map(c => `<td>${c}</td>`).join("")}</tr>`)
  .join("");

/* ---------- pomodoro ---------- */
const POMO_FOCUS = 25 * 60, POMO_BREAK = 5 * 60;
let pomoLeft = POMO_FOCUS, pomoRunning = false, pomoTimer = null, pomoMode = "focus";
let pomoSessions = store.get("pomoSessions", 0);
$("#pomoCount").textContent = pomoSessions;
const CIRC = 2 * Math.PI * 88;
$("#pomoFill").style.strokeDasharray = CIRC;

function pomoRender() {
  const m = String(Math.floor(pomoLeft / 60)).padStart(2, "0");
  const s = String(pomoLeft % 60).padStart(2, "0");
  $("#pomoTime").textContent = `${m}:${s}`;
  $("#pomoMode").textContent = pomoMode === "focus" ? "FOCUS" : "BREAK";
  const frac = pomoMode === "focus" ? pomoLeft / POMO_FOCUS : pomoLeft / POMO_BREAK;
  $("#pomoFill").style.strokeDashoffset = CIRC * (1 - frac);
  $("#pomoFill").style.stroke = pomoMode === "focus" ? "var(--accent)" : "var(--good)";
}
function pomoTick() {
  pomoLeft--;
  if (pomoLeft <= 0) {
    if (pomoMode === "focus") {
      pomoSessions++;
      store.set("pomoSessions", pomoSessions);
      $("#pomoCount").textContent = pomoSessions;
      addXP(10, "focus session complete");
      toast("☕ Focus session done — take a 5 min break!");
      pomoMode = "break"; pomoLeft = POMO_BREAK;
    } else {
      toast("▶ Break's over — back to code!");
      pomoMode = "focus"; pomoLeft = POMO_FOCUS;
    }
  }
  pomoRender();
}
$("#pomoStart").addEventListener("click", () => {
  pomoRunning = !pomoRunning;
  $("#pomoStart").textContent = pomoRunning ? "⏸ Pause" : "▶ Start";
  if (pomoRunning) pomoTimer = setInterval(pomoTick, 1000);
  else clearInterval(pomoTimer);
});
$("#pomoReset").addEventListener("click", () => {
  clearInterval(pomoTimer);
  pomoRunning = false;
  $("#pomoStart").textContent = "▶ Start";
  pomoMode = "focus"; pomoLeft = POMO_FOCUS;
  pomoRender();
});
pomoRender();

})();
