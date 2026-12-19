/* ============================================================
   S.H.I.E.L.D. CLASSIFIED FILE — script.js
   Everything here runs with plain JavaScript. No build step,
   no external APIs, no accounts. Search "EDIT ME" to find the
   three spots you'll likely want to personalize.
   ============================================================ */

(() => {
  "use strict";

  /* ---------- tiny sound engine (no audio files needed) ---------- */
  let audioCtx = null;
  let muted = false;
  function beep(freq = 440, dur = 0.08, type = "sine", vol = 0.05) {
    if (muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = vol;
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.stop(audioCtx.currentTime + dur);
    } catch (e) { /* audio not available, fail silently */ }
  }
  const sfx = {
    tick: () => beep(900, 0.03, "square", 0.03),
    confirm: () => beep(520, 0.12, "sine", 0.06),
    open: () => beep(260, 0.18, "sawtooth", 0.05),
    accept: () => { beep(440, 0.1); setTimeout(() => beep(660, 0.14), 90); setTimeout(() => beep(880, 0.2), 180); },
    decline: () => beep(180, 0.2, "triangle", 0.05),
  };
  const muteBtn = document.getElementById("muteBtn");
  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.textContent = muted ? "🔇" : "🔈";
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- screen manager ---------- */
  const screens = Array.from(document.querySelectorAll(".screen"));
  function goTo(name) {
    const current = screens.find(s => s.classList.contains("active"));
    const next = screens.find(s => s.dataset.screen === name);
    if (!next || next === current) return;
    if (current) current.classList.remove("active", "entering");
    next.classList.add("active", "entering");
    window.scrollTo(0, 0);
  }

  /* ---------- typed-line helper ---------- */
  function typeLines(container, lines, { delay = 450, onDone } = {}) {
    container.innerHTML = "";
    let i = 0;
    function next() {
      if (i >= lines.length) { if (onDone) onDone(); return; }
      const p = document.createElement("div");
      p.className = "line";
      p.textContent = lines[i];
      container.appendChild(p);
      sfx.tick();
      i++;
      setTimeout(next, reduceMotion ? 30 : delay);
    }
    next();
  }

  /* =========================================================
     SCREEN 0 — BOOT
     ========================================================= */
  const bootLog = document.getElementById("bootLog");
  const accessBtn = document.getElementById("accessBtn");
  typeLines(bootLog, [
    "> establishing secure uplink...",
    "> decrypting channel... OK",
    "> incoming classified transmission...",
  ], {
    delay: 650,
    onDone: () => {
      accessBtn.classList.remove("hidden");
    }
  });
  accessBtn.addEventListener("click", () => { sfx.open(); goTo("verify"); });

  /* =========================================================
     SCREEN 1 — VERIFY
     ========================================================= */
  const verifyForm = document.getElementById("verifyForm");
  const agentNameInput = document.getElementById("agentName");
  const confirmLine = document.getElementById("confirmLine");
  let agentName = "AGENT";

  verifyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = agentNameInput.value.trim();
    agentName = val.length ? val.toUpperCase() : "AGENT";
    sfx.confirm();
    confirmLine.textContent = `IDENTITY CONFIRMED. WELCOME, ${agentName}.`;
    confirmLine.classList.remove("hidden");
    verifyForm.querySelector("button").disabled = true;
    setTimeout(() => { buildDossier(); goTo("dossier"); }, 1200);
  });

  /* =========================================================
     SCREEN 2 — DOSSIER
     ========================================================= */
  function hashString(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) >>> 0; }
    return h;
  }
  function buildDossier() {
    const h = hashString(agentName + "-SHIELD");
    const idNum = `SH-${(h % 90000 + 10000)}`;
    const clearanceLevels = ["LEVEL 6 — NEED TO KNOW", "LEVEL 7 — AVENGERS-ADJACENT", "LEVEL 8 — ABOVE TOP SECRET", "LEVEL 9 — TONY STARK DOES NOT HAVE THIS"];
    const clearance = clearanceLevels[h % clearanceLevels.length];
    document.getElementById("dossierName").textContent = agentName;
    document.getElementById("dossierId").textContent = idNum;
    document.getElementById("dossierClearance").textContent = clearance;
    const fill = document.querySelector(".scan-bar-fill");
    fill.style.width = "0%";
    requestAnimationFrame(() => { fill.style.transition = "width 1.1s ease"; fill.style.width = "100%"; });
  }
  document.getElementById("toQuizBtn").addEventListener("click", () => { sfx.open(); goTo("quiz"); startQuiz(); });

  /* =========================================================
     SCREEN 3 — QUIZ
     ========================================================= */
  const QUESTIONS = [
    {
      q: "Iron Man or Captain America?",
      opts: [
        { t: "Iron Man — genius, billionaire, a little dramatic.", tag: "stark" },
        { t: "Captain America — do the right thing, every time.", tag: "cap" },
      ]
    },
    {
      q: "Thor or Loki?",
      opts: [
        { t: "Thor — loud, loyal, occasionally sets things on fire by accident.", tag: "thor" },
        { t: "Loki — has a plan. Has several plans. Trusts none of them.", tag: "loki" },
      ]
    },
    {
      q: "Which Infinity Stone would you choose?",
      opts: [
        { t: "Mind Stone — I want to know everything.", tag: "mind" },
        { t: "Time Stone — I want a second chance at things.", tag: "time" },
        { t: "Soul Stone — I care more about people than power.", tag: "soul" },
      ]
    },
    {
      q: "Would you survive the Snap?",
      opts: [
        { t: "Obviously. I'm far too important to the plot.", tag: "survive" },
        { t: "Statistically, 50/50. I've made peace with it.", tag: "coinflip" },
      ]
    },
    {
      q: "Which Avenger would you want as a teammate?",
      opts: [
        { t: "Natasha Romanoff — quiet, lethal, always has an exit plan.", tag: "nat" },
        { t: "Spider-Man — young, earnest, will absolutely panic at a key moment.", tag: "spidey" },
        { t: "Okoye — zero patience for nonsense, and that's exactly what's needed.", tag: "okoye" },
      ]
    },
  ];
  const answers = [];
  let qIndex = 0;
  const quizStage = document.getElementById("quizStage");
  const quizFill = document.getElementById("quizProgressFill");

  function startQuiz() {
    answers.length = 0;
    qIndex = 0;
    renderQuestion();
  }
  function renderQuestion() {
    quizFill.style.width = `${(qIndex / QUESTIONS.length) * 100}%`;
    const item = QUESTIONS[qIndex];
    quizStage.innerHTML = "";
    const qEl = document.createElement("p");
    qEl.className = "quiz-q";
    qEl.textContent = `Q${qIndex + 1}. ${item.q}`;
    quizStage.appendChild(qEl);
    const optsWrap = document.createElement("div");
    optsWrap.className = "quiz-opts";
    item.opts.forEach(opt => {
      const b = document.createElement("button");
      b.className = "opt-btn";
      b.type = "button";
      b.textContent = opt.t;
      b.addEventListener("click", () => {
        sfx.tick();
        b.classList.add("chosen");
        Array.from(optsWrap.children).forEach(c => c.disabled = true);
        answers.push(opt.tag);
        setTimeout(() => {
          qIndex++;
          if (qIndex < QUESTIONS.length) renderQuestion();
          else finishQuiz();
        }, 420);
      });
      optsWrap.appendChild(b);
    });
    quizStage.appendChild(optsWrap);
  }
  function finishQuiz() {
    quizFill.style.width = "100%";
    sfx.confirm();
    setTimeout(() => { goTo("jarvis"); runJarvis(); }, 500);
  }

  /* =========================================================
     SCREEN 4 — JARVIS
     ========================================================= */
  const jarvisLog = document.getElementById("jarvisLog");
  const jarvisContinue = document.getElementById("jarvisContinue");

  function describeAnswers() {
    const has = (t) => answers.includes(t);
    if (has("loki") && has("mind")) return "a strategist who likes knowing how the trick works before admiring it";
    if (has("cap") && has("soul")) return "someone who leads with loyalty before anything else";
    if (has("stark") && has("time")) return "brilliant, a little reckless, and quietly hoping for a do-over on something";
    if (has("thor")) return "someone who commits fully, consequences negotiable";
    if (has("nat") || has("okoye")) return "someone who'd rather be competent than liked, and ends up both";
    return "a highly specific combination of brave and chaotic";
  }

  function runJarvis() {
    jarvisContinue.classList.add("hidden");
    const trait = describeAnswers();
    const lines = [
      `Good evening, ${agentName}.`,
      "Running personality analysis on assessment responses...",
      "Cross-referencing with Avengers Initiative database...",
      `Preliminary read: ${trait}.`,
      "Interesting. Your compatibility with the Avengers Initiative is unusually high.",
      "One moment. Director's office is requesting a word directly.",
    ];
    typeLines(jarvisLog, lines, {
      delay: 900,
      onDone: () => { jarvisContinue.classList.remove("hidden"); sfx.open(); }
    });
  }
  jarvisContinue.addEventListener("click", () => { sfx.open(); goTo("final"); runFinal(); });

  /* =========================================================
     SCREEN 5 — FINAL MISSION
     ========================================================= */
  const finalStage = document.getElementById("finalStage");

  const INVITE_TEXT = "Would you like to join me for coffee sometime?";
  const SIGNATURE = "— From someone who shares your love of the MCU.";

  function runFinal() {
    finalStage.innerHTML = "";
    const lineWrap = document.createElement("div");
    finalStage.appendChild(lineWrap);
    const lines = [
      `Agent ${agentName}, I have a personal request.`,
      "This one isn't on file with the Director.",
    ];
    let i = 0;
    function nextLine() {
      if (i >= lines.length) { showInvite(); return; }
      const p = document.createElement("p");
      p.className = "final-line";
      p.style.animationDelay = "0s";
      p.textContent = lines[i];
      lineWrap.appendChild(p);
      i++;
      setTimeout(nextLine, reduceMotion ? 50 : 900);
    }
    nextLine();
  }

  function showInvite() {
    const box = document.createElement("div");
    box.className = "invite-box";
    box.innerHTML = `
      <p class="invite-text">${INVITE_TEXT}</p>
      <div class="mission-choices">
        <button class="btn btn-primary" id="acceptBtn">ACCEPT MISSION</button>
        <button class="btn btn-decline" id="declineBtn">DECLINE MISSION</button>
      </div>
    `;
    finalStage.appendChild(box);
    document.getElementById("acceptBtn").addEventListener("click", onAccept);
    document.getElementById("declineBtn").addEventListener("click", onDecline);
  }

  function burstEffect() {
    if (reduceMotion) return;
    const wrap = document.createElement("div");
    wrap.className = "pulse-burst";
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span");
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 160;
      s.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      s.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      s.style.animationDelay = `${Math.random() * 0.15}s`;
      wrap.appendChild(s);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1400);
  }

  function onAccept() {
    sfx.accept();
    burstEffect();
    goTo("result");
    renderResult({
      title: "MISSION STATUS: ACCEPTED",
      body: "Confirmed. The Director's paperwork is already backdated. Logistics will be sorted the normal way — in person.",
      celebratory: true
    });
  }
  function onDecline() {
    sfx.decline();
    goTo("result");
    renderResult({
      title: "MISSION STATUS: STOOD DOWN",
      body: "Noted and respected, no debrief required. The offer doesn't expire or come with a penalty — the file's just quietly closed. Thanks for humoring the whole classified-dossier bit either way.",
      celebratory: false
    });
  }

  /* =========================================================
     SCREEN 6 — RESULT
     ========================================================= */
  const resultPanel = document.getElementById("resultPanel");
  function renderResult({ title, body, celebratory }) {
    resultPanel.innerHTML = `
      <h2 class="result-title">${title}</h2>
      <p class="result-body">${body}</p>
      ${celebratory ? `<p class="result-body">Some missions are worth taking a chance on.</p>` : ``}
      <p class="signature">${SIGNATURE}</p>
    `;
  }

})();
