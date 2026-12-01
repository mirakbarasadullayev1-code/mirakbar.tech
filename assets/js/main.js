/* ==========================================================================
   mirakbar.tech — Interactive Engine & Site Controllers
   ========================================================================== */

(function () {
  const cfg = window.SITE_CONFIG || {};

  // ---------------- Toast Helper ----------------
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  // ---------------- Copy Buttons ----------------
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(value);
        showToast("Copied: " + value);
      } catch {
        showToast("Email: " + value);
      }
    });
  });

  // ---------------- GitHub Dynamic Link Wiring ----------------
  const ghUrl = cfg.githubUsername
    ? `https://github.com/${cfg.githubUsername}`
    : "https://github.com";

  document.querySelectorAll("[data-github-link]").forEach((el) => {
    el.setAttribute("href", ghUrl);
    if (cfg.githubUsername) {
      const label = el.querySelector("[data-github-label]");
      if (label) label.textContent = `@${cfg.githubUsername}`;
    }
  });

  // ---------------- Live Shenzhen Clock (UTC+8) ----------------
  function updateShenzhenClock() {
    const els = document.querySelectorAll("[data-shenzhen-time]");
    if (!els.length) return;
    const now = new Date();
    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(now);
    els.forEach((el) => {
      el.textContent = `${formatted} UTC+8`;
    });
  }
  updateShenzhenClock();
  setInterval(updateShenzhenClock, 1000);

  // ---------------- Mobile Menu Toggle ----------------
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---------------- Hero Geometric Lattice Canvas ----------------
  const heroCanvas = document.getElementById("heroVectorCanvas");
  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    let mode = "basis";
    let pointer = { x: 0.5, y: 0.5 };
    let tick = 0;

    function resizeCanvas(canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      return { w: rect.width, h: rect.height, dpr };
    }

    heroCanvas.addEventListener("mousemove", (e) => {
      const r = heroCanvas.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width;
      pointer.y = (e.clientY - r.top) / r.height;
    });

    document.querySelectorAll("[data-hero-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-hero-mode");
        document
          .querySelectorAll("[data-hero-mode]")
          .forEach((b) => b.classList.toggle("is-active", b === btn));
      });
    });

    function drawHeroCanvas() {
      const { w, h, dpr } = resizeCanvas(heroCanvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const scale = 28;
      const driftX = (pointer.x - 0.5) * 0.45;
      const driftY = (pointer.y - 0.5) * 0.45;

      // Choose transformation matrix based on active mode
      let m = [1, 0, 0, 1];
      if (mode === "basis") {
        m = [
          1.15 + Math.sin(tick * 0.015) * 0.08 + driftX * 0.4,
          0.25 + driftY * 0.3,
          -0.18 + driftX * 0.25,
          1.05 + Math.cos(tick * 0.015) * 0.08
        ];
      } else if (mode === "shear") {
        m = [1.0, 0.72 + Math.sin(tick * 0.018) * 0.16 + driftX * 0.4, 0.0, 1.0];
      } else if (mode === "rotate") {
        const a = tick * 0.012 + driftX * 0.9;
        m = [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
      }

      const project = (gx, gy) => ({
        x: cx + (m[0] * gx + m[1] * gy) * scale,
        y: cy - (m[2] * gx + m[3] * gy) * scale
      });

      // Subtle reference grid
      ctx.strokeStyle = "rgba(23, 22, 20, 0.06)";
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * scale, 0);
        ctx.lineTo(cx + i * scale, h);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, cy + i * scale);
        ctx.lineTo(w, cy + i * scale);
        ctx.stroke();
      }

      // Transformed grid lines
      ctx.strokeStyle = "rgba(196, 77, 41, 0.22)";
      ctx.lineWidth = 1.1;
      for (let i = -4; i <= 4; i++) {
        const p1 = project(i, -4);
        const p2 = project(i, 4);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        const q1 = project(-4, i);
        const q2 = project(4, i);
        ctx.beginPath();
        ctx.moveTo(q1.x, q1.y);
        ctx.lineTo(q2.x, q2.y);
        ctx.stroke();
      }

      // Basis vectors e1 (terracotta) and e2 (jade)
      const o = project(0, 0);
      const e1 = project(2, 0);
      const e2 = project(0, 2);
      const sum = project(2, 2);

      // Parallelogram fill
      ctx.fillStyle = "rgba(22, 101, 81, 0.09)";
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(e1.x, e1.y);
      ctx.lineTo(sum.x, sum.y);
      ctx.lineTo(e2.x, e2.y);
      ctx.closePath();
      ctx.fill();

      function drawArrow(from, to, color) {
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();

        const ang = Math.atan2(to.y - from.y, to.x - from.x);
        ctx.beginPath();
        ctx.moveTo(to.x, to.y);
        ctx.lineTo(to.x - 8 * Math.cos(ang - 0.4), to.y - 8 * Math.sin(ang - 0.4));
        ctx.lineTo(to.x - 8 * Math.cos(ang + 0.4), to.y - 8 * Math.sin(ang + 0.4));
        ctx.closePath();
        ctx.fill();
      }

      drawArrow(o, e1, "#C44D29");
      drawArrow(o, e2, "#166551");

      tick += 1;
      requestAnimationFrame(drawHeroCanvas);
    }
    requestAnimationFrame(drawHeroCanvas);
  }

  // ---------------- Interactive 2x2 Matrix Sandbox ----------------
  const pgCanvas = document.getElementById("matrixPlaygroundCanvas");
  if (pgCanvas) {
    const pctx = pgCanvas.getContext("2d");
    const inputs = {
      a: document.getElementById("matA"),
      b: document.getElementById("matB"),
      c: document.getElementById("matC"),
      d: document.getElementById("matD")
    };
    const detEl = document.getElementById("matDet");
    const traceEl = document.getElementById("matTrace");
    const rankEl = document.getElementById("matRank");

    const presets = {
      identity: [1, 0, 0, 1],
      shear: [1, 1.2, 0, 1],
      rotate: [0, -1, 1, 0],
      singular: [1.5, 1.5, 1, 1]
    };

    function renderMatrixSandbox() {
      const a = parseFloat(inputs.a.value) || 0;
      const b = parseFloat(inputs.b.value) || 0;
      const c = parseFloat(inputs.c.value) || 0;
      const d = parseFloat(inputs.d.value) || 0;

      const det = a * d - b * c;
      const trace = a + d;
      const rank = Math.abs(det) > 1e-6 ? "2 (Full)" : (a || b || c || d ? "1 (Collapsed)" : "0");

      detEl.textContent = det.toFixed(2);
      traceEl.textContent = trace.toFixed(2);
      rankEl.textContent = rank;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = pgCanvas.getBoundingClientRect();
      pgCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
      pgCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const w = rect.width;
      const h = rect.height;
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const step = 34;

      const tx = (x, y) => ({
        x: cx + (a * x + b * y) * step,
        y: cy - (c * x + d * y) * step
      });

      // Fixed coordinate axes
      pctx.strokeStyle = "rgba(23, 22, 20, 0.14)";
      pctx.lineWidth = 1;
      pctx.beginPath();
      pctx.moveTo(0, cy);
      pctx.lineTo(w, cy);
      pctx.moveTo(cx, 0);
      pctx.lineTo(cx, h);
      pctx.stroke();

      // Transformed span grid
      pctx.strokeStyle = "rgba(196, 77, 41, 0.22)";
      for (let i = -5; i <= 5; i++) {
        const p1 = tx(i, -5);
        const p2 = tx(i, 5);
        pctx.beginPath();
        pctx.moveTo(p1.x, p1.y);
        pctx.lineTo(p2.x, p2.y);
        pctx.stroke();

        const q1 = tx(-5, i);
        const q2 = tx(5, i);
        pctx.beginPath();
        pctx.moveTo(q1.x, q1.y);
        pctx.lineTo(q2.x, q2.y);
        pctx.stroke();
      }

      // Unit square image (determinant area)
      const o = tx(0, 0);
      const v1 = tx(1, 0);
      const v2 = tx(0, 1);
      const v12 = tx(1, 1);

      pctx.fillStyle = Math.abs(det) < 1e-6 ? "rgba(196, 77, 41, 0.18)" : "rgba(22, 101, 81, 0.14)";
      pctx.beginPath();
      pctx.moveTo(o.x, o.y);
      pctx.lineTo(v1.x, v1.y);
      pctx.lineTo(v12.x, v12.y);
      pctx.lineTo(v2.x, v2.y);
      pctx.closePath();
      pctx.fill();

      function vec(to, color, label) {
        pctx.strokeStyle = color;
        pctx.fillStyle = color;
        pctx.lineWidth = 2.6;
        pctx.beginPath();
        pctx.moveTo(o.x, o.y);
        pctx.lineTo(to.x, to.y);
        pctx.stroke();

        pctx.beginPath();
        pctx.arc(to.x, to.y, 4, 0, Math.PI * 2);
        pctx.fill();

        pctx.font = "600 11px IBM Plex Mono, monospace";
        pctx.fillText(label, to.x + 7, to.y - 6);
      }

      vec(v1, "#C44D29", `î'(${a}, ${c})`);
      vec(v2, "#166551", `ĵ'(${b}, ${d})`);
    }

    Object.values(inputs).forEach((inp) => inp.addEventListener("input", renderMatrixSandbox));
    document.querySelectorAll("[data-matrix-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const vals = presets[btn.getAttribute("data-matrix-preset")];
        if (!vals) return;
        [inputs.a.value, inputs.b.value, inputs.c.value, inputs.d.value] = vals;
        renderMatrixSandbox();
      });
    });
    window.addEventListener("resize", renderMatrixSandbox);
    renderMatrixSandbox();
  }

  // ---------------- Learning Section Tabs ----------------
  document.querySelectorAll("[data-tab-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab-target");
      document
        .querySelectorAll("[data-tab-target]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      document
        .querySelectorAll("[data-tab-panel]")
        .forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-tab-panel") === target));
    });
  });

  // ---------------- CS Ground Zero Phase Selector ----------------
  const phaseData = {
    "0": {
      badge: "PHASE 0 · COMPUTER FLUENCY",
      title: "Hardware, Keyboard Velocity & Developer Environment",
      summary: "Before writing production software, master the machine: CPU/RAM/SSD architecture, touch typing (>40–50 WPM), zsh terminal workflows, Git & GitHub version control, and VS Code.",
      modules: [
        ["01.01 Hardware, OS & How Computers Think", "CPU fetch-decode-execute, RAM vs SSD, binary & OS kernels"],
        ["01.02 Touch Typing & Keyboard Mastery", "Breaking look-down habits and keyboard-first editing"],
        ["01.03 Terminal & Shell Foundations", "Navigating macOS/Linux zsh, pipes, file operations & permissions"],
        ["01.04 Git & GitHub from Scratch", "Snapshots, commits, branches, remote sync & portfolio publishing"],
        ["01.05 Developer Environment & Tools", "VS Code setup, linters, formatters & Homebrew"]
      ]
    },
    "1": {
      badge: "PHASE 1 · PROGRAMMING FUNDAMENTALS",
      title: "Python Core Syntax, Debugging & 10 Mini-Projects",
      summary: "Building algorithmic thinking through decomposition, pseudocode, Python data structures, traceback debugging, and 10 hands-on CLI/API applications.",
      modules: [
        ["02.01 Thinking Like a Programmer", "Problem decomposition, flowcharts, pseudocode & invariants"],
        ["02.02 Python Core Syntax & First Programs", "Types, control flow, functions, dicts, lists & File I/O"],
        ["02.03 Debugging, Errors & Problem Solving", "Reading tracebacks, rubber-ducking & isolating edge cases"],
        ["02.04 10 Progressive Beginner Mini-Projects", "From currency converter & password generator to Markdown automation"]
      ]
    },
    "2": {
      badge: "PHASE 2 · CORE CS ARCHITECTURE",
      title: "Data Structures, C Memory Model, OS & Networking",
      summary: "Understanding what happens beneath high-level Python code: Stack vs Heap, raw pointers in C, Big-O complexity, virtual memory, and TCP/IP + HTTP.",
      modules: [
        ["03.01 Data Structures & Algorithms", "Big-O analysis, arrays, linked lists, hash maps, trees & sorting"],
        ["03.02 How Code Actually Runs (C & Memory)", "Compilers vs interpreters, pointers, malloc/free & stack frames"],
        ["03.03 Operating Systems & Filesystems", "Processes, threads, concurrency, virtual memory & syscalls"],
        ["03.04 Computer Networking & The Web", "IP, TCP/UDP, DNS resolution, HTTP/HTTPS, REST APIs & JSON"]
      ]
    },
    "3": {
      badge: "PHASE 3 · CURRICULA & C++ BRIDGE",
      title: "Harvard CS50x, MIT Missing Semester & HITSZ Year 2 Prep",
      summary: "Curated world-class curricula paired with a strategic bridge into HITSZ's Year 2 C++ OOP and Data Structures courses using JetBrains CLion and Educative.",
      modules: [
        ["04.01 Gold Standard Free Curricula", "Harvard CS50x, MIT Missing Semester, OSSU & TeachYourselfCS"],
        ["04.02 Channels, Books & Reference Craft", "3Blue1Brown, Ben Eater, Computerphile, NeetCode & ThePrimeagen"],
        ["04.03 Interactive Coding Platforms", "Exercism, LeetCode, freeCodeCamp & HackerRank"],
        ["04.04 GitHub Student Pack & HITSZ C++ Bridge", "JetBrains CLion, Copilot & pre-studying C++ pointers/OOP for Year 2"]
      ]
    },
    "4": {
      badge: "PHASE 4 · DELIBERATE PRACTICE",
      title: "Escaping Tutorial Hell & Weekly Execution Cadence",
      summary: "Sustaining long-term engineering momentum through the 80/20 project method, Feynman explanations, and structured 10h–20h weekly study schedules.",
      modules: [
        ["05.01 Escaping Tutorial Hell (Project Method)", "Reading official docs, building unassisted & debugging independently"],
        ["05.02 Weekly Study Timetable & Milestones", "Balancing HITSZ math/physics lectures with evening coding sprints"]
      ]
    }
  };

  const phaseDetailEl = document.getElementById("phaseDetail");
  function renderPhase(key) {
    const d = phaseData[key];
    if (!d || !phaseDetailEl) return;
    phaseDetailEl.innerHTML = `
      <span class="badge badge-accent">${d.badge}</span>
      <h3 style="margin:12px 0 6px;font-family:var(--font-display);font-size:1.2rem;">${d.title}</h3>
      <p style="margin:0;color:var(--ink-secondary);font-size:0.9rem;">${d.summary}</p>
      <ul class="module-list">
        ${d.modules.map(([t, s]) => `<li><strong>${t}</strong><span>${s}</span></li>`).join("")}
      </ul>
    `;
  }

  document.querySelectorAll("[data-phase]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.getAttribute("data-phase");
      document
        .querySelectorAll("[data-phase]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      renderPhase(p);
    });
  });
  if (phaseDetailEl) renderPhase("0");

  // ---------------- Mini-Projects Filter ----------------
  document.querySelectorAll("[data-proj-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-proj-filter");
      document
        .querySelectorAll("[data-proj-filter]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll("[data-proj-cat]").forEach((card) => {
        const show = cat === "all" || card.getAttribute("data-proj-cat") === cat;
        card.style.display = show ? "block" : "none";
      });
    });
  });

  // ---------------- Command Palette (⌘K) ----------------
  const indexItems = [
    { title: "Matrix Computation Laboratory", cat: "STEM Labs", desc: "Arbitrary-dimension multiplication, LU, RREF & inverse", href: "/labs/?app=matrix-laboratory" },
    { title: "Vector & Matrix Visualizer", cat: "STEM Labs", desc: "2D linear combinations, span grid & dot products", href: "/labs/?app=vector-matrix-visualizer" },
    { title: "Matrix & Linear Systems Workbench", cat: "STEM Labs", desc: "Gaussian solver, det(A) scaling & eigenvalues", href: "/labs/?app=matrix-systems-workbench" },
    { title: "Calculus & Riemann Laboratory", cat: "STEM Labs", desc: "Left/Right/Midpoint/Simpson integration & concavity", href: "/labs/?app=calculus-riemann-lab" },
    { title: "Precalculus & Function Studio", cat: "STEM Labs", desc: "Function transformations, unit circle & difference quotient", href: "/labs/?app=precalculus-function-studio" },
    { title: "Physics Mechanics Sandbox", cat: "STEM Labs", desc: "2D ballistic trajectory with drag & damped oscillator", href: "/labs/?app=physics-mechanics-sandbox" },
    { title: "HITSZ CS26 Degree Blueprint", cat: "Courses", desc: "113.5 credits · Math Analysis, Linear Algebra, Discrete Math, Physics", href: "/#learning" },
    { title: "CS Ground Zero Roadmap", cat: "Courses", desc: "Phase 0–4 self-study track: Terminal, Git, Python, C/C++", href: "/#learning" },
    { title: "Artificial Intelligence (Track A)", cat: "Interests", desc: "LLMs, NLP, Computer Vision, Agentic Systems", href: "/#interests" },
    { title: "Cybersecurity (Track B)", cat: "Interests", desc: "Applied cryptography, memory safety & zero-trust", href: "/#interests" },
    { title: "From Ground Zero to C++ Systems", cat: "Notes", desc: "Bridging Python fundamentals to HITSZ Year 2 C++", href: "/notes/cs-ground-zero.html" },
    { title: "Visualizing Linear Algebra & Mechanics", cat: "Notes", desc: "Why I built 6 offline interactive HTML labs for Year 1", href: "/notes/visual-math-labs.html" },
    { title: "Inside HITSZ & Shenzhen's University Town", cat: "Notes", desc: "Studying CS in Nanshan's Greater Bay Area corridor", href: "/notes/hitsz-shenzhen.html" }
  ];

  const backdrop = document.getElementById("indexModal");
  const searchInput = document.getElementById("indexSearchInput");
  const resultsEl = document.getElementById("indexModalResults");
  let activeCat = "All";
  let selectedIdx = 0;

  function renderModalResults() {
    if (!resultsEl) return;
    const q = (searchInput?.value || "").trim().toLowerCase();
    const filtered = indexItems.filter((item) => {
      const catOk = activeCat === "All" || item.cat === activeCat;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.cat.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (!filtered.length) {
      resultsEl.innerHTML = `<div style="padding:20px;text-align:center;color:var(--ink-muted);font-size:0.88rem;">No matching entries for "${q}".</div>`;
      return;
    }
    if (selectedIdx >= filtered.length) selectedIdx = 0;

    resultsEl.innerHTML = filtered
      .map(
        (item, idx) => `
      <a class="modal-item ${idx === selectedIdx ? "is-selected" : ""}" href="${item.href}">
        <div>
          <strong>${item.title}</strong>
          <span>${item.desc}</span>
        </div>
        <span class="badge">${item.cat}</span>
      </a>
    `
      )
      .join("");

    resultsEl.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => closeModal());
    });
  }

  function openModal() {
    if (!backdrop) return;
    backdrop.classList.add("is-open");
    selectedIdx = 0;
    renderModalResults();
    setTimeout(() => searchInput?.focus(), 20);
  }

  function closeModal() {
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
  }

  document.querySelectorAll("[data-open-index]").forEach((btn) => {
    btn.addEventListener("click", openModal);
  });

  document.getElementById("closeIndexBtn")?.addEventListener("click", closeModal);
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });

  searchInput?.addEventListener("input", () => {
    selectedIdx = 0;
    renderModalResults();
  });

  document.querySelectorAll("[data-modal-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.getAttribute("data-modal-cat");
      document
        .querySelectorAll("[data-modal-cat]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      selectedIdx = 0;
      renderModalResults();
    });
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (backdrop?.classList.contains("is-open")) closeModal();
      else openModal();
      return;
    }
    if (!backdrop?.classList.contains("is-open")) return;
    const links = resultsEl?.querySelectorAll("a.modal-item") || [];
    if (e.key === "Escape") {
      closeModal();
    } else if (e.key === "ArrowDown" && links.length) {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % links.length;
      renderModalResults();
    } else if (e.key === "ArrowUp" && links.length) {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + links.length) % links.length;
      renderModalResults();
    } else if (e.key === "Enter" && links[selectedIdx]) {
      e.preventDefault();
      links[selectedIdx].click();
    }
  });
})();
