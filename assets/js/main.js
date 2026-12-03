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

  // ---------------- Hero Interactive 3D Abstract Geometry Canvas ----------------
  const heroCanvas = document.getElementById("heroVectorCanvas");
  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    let mode = "tesseract";
    let rotX = 0.42;
    let rotY = 0.65;
    let velX = 0.0025;
    let velY = 0.0055;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let phase4D = 0;

    function resizeCanvas(canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      return { w: rect.width, h: rect.height, dpr };
    }

    // Drag-to-rotate with smooth inertia
    heroCanvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
      heroCanvas.classList.add("is-dragging");
      heroCanvas.setPointerCapture(e.pointerId);
    });

    heroCanvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.009;
      velX = dy * 0.009;
      rotY += velY;
      rotX += velX;
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      heroCanvas.classList.remove("is-dragging");
      try {
        heroCanvas.releasePointerCapture(e.pointerId);
      } catch {}
    }
    heroCanvas.addEventListener("pointerup", endDrag);
    heroCanvas.addEventListener("pointercancel", endDrag);

    document.querySelectorAll("[data-hero-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-hero-mode");
        document
          .querySelectorAll("[data-hero-mode]")
          .forEach((b) => b.classList.toggle("is-active", b === btn));
      });
    });

    function rotate3D(p, rx, ry) {
      // Rotate around Y then X
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const x1 = p[0] * cy - p[2] * sy;
      const z1 = p[0] * sy + p[2] * cy;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const y2 = p[1] * cx - z1 * sx;
      const z2 = p[1] * sx + z1 * cx;
      return [x1, y2, z2];
    }

    function project3D(p, w, h, fov = 3.6, scale = 138) {
      const dist = fov / (fov - p[2]);
      const cx = w * 0.5;
      const cy = h * 0.45;
      return {
        x: cx + p[0] * scale * dist,
        y: cy - p[1] * scale * dist,
        z: p[2],
        s: dist
      };
    }

    // Geometry 1: 4D Tesseract (16 vertices, 32 edges)
    const tesseractVerts = [];
    for (let i = 0; i < 16; i++) {
      tesseractVerts.push([
        i & 1 ? 1 : -1,
        i & 2 ? 1 : -1,
        i & 4 ? 1 : -1,
        i & 8 ? 1 : -1
      ]);
    }
    const tesseractEdges = [];
    for (let i = 0; i < 16; i++) {
      for (let b = 0; b < 4; b++) {
        const j = i ^ (1 << b);
        if (i < j) tesseractEdges.push([i, j, b]);
      }
    }

    // Geometry 2: Golden-ratio Icosahedron + Inner Octahedron
    const phi = (1 + Math.sqrt(5)) / 2;
    const icoVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ].map((v) => {
      const len = Math.hypot(v[0], v[1], v[2]);
      return [v[0] / len, v[1] / len, v[2] / len];
    });
    const icoFaces = [
      [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
      [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
      [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
      [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
    ];
    const octVerts = [[0.52,0,0],[-0.52,0,0],[0,0.52,0],[0,-0.52,0],[0,0,0.52],[0,0,-0.52]];
    const octEdges = [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]];

    function drawBackgroundFrame(w, h) {
      // Subtle editorial crosshair & orbital ring
      ctx.strokeStyle = "rgba(23, 22, 20, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.45, Math.min(w, h) * 0.34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 12, h * 0.45);
      ctx.lineTo(w * 0.5 + 12, h * 0.45);
      ctx.moveTo(w * 0.5, h * 0.45 - 12);
      ctx.lineTo(w * 0.5, h * 0.45 + 12);
      ctx.stroke();
    }

    function drawTesseract(w, h) {
      const ca = Math.cos(phase4D), sa = Math.sin(phase4D);
      const cb = Math.cos(phase4D * 0.7), sb = Math.sin(phase4D * 0.7);
      const baseScale = Math.min(w, h) * 0.285;
      const pts = tesseractVerts.map(([x, y, z, w4]) => {
        // 4D rotation in XW and ZW planes
        const x1 = x * ca - w4 * sa;
        const w1 = x * sa + w4 * ca;
        const z1 = z * cb - w1 * sb;
        const w2 = z * sb + w1 * cb;
        const p4 = 2.0 / (2.95 - w2);
        const p3 = rotate3D([x1 * p4, y * p4, z1 * p4], rotX, rotY);
        return project3D(p3, w, h, 4.2, baseScale);
      });

      const sortedEdges = tesseractEdges
        .map(([i, j, bit]) => ({ i, j, bit, z: (pts[i].z + pts[j].z) * 0.5 }))
        .sort((a, b) => a.z - b.z);

      for (const e of sortedEdges) {
        const a = pts[e.i], b = pts[e.j];
        const depthAlpha = Math.max(0.24, Math.min(0.95, 0.52 + e.z * 0.35));
        if (e.bit === 3) {
          ctx.strokeStyle = `rgba(22, 101, 81, ${depthAlpha})`; // 4D struts in jade
          ctx.lineWidth = 1.5;
        } else if ((e.i & 8) && (e.j & 8)) {
          ctx.strokeStyle = `rgba(196, 77, 41, ${depthAlpha})`; // Inner/outer cell in terracotta
          ctx.lineWidth = 1.9;
        } else {
          ctx.strokeStyle = `rgba(23, 22, 20, ${depthAlpha * 0.78})`; // Charcoal frame
          ctx.lineWidth = 1.4;
        }
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (const p of pts) {
        ctx.fillStyle = p.z > 0 ? "#C44D29" : "#171614";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.3 * p.s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawIcosahedron(w, h) {
      const pts3 = icoVerts.map((v) => rotate3D(v, rotX, rotY));
      const pts2 = pts3.map((v) => project3D(v, w, h, 3.8, 86));

      // Painter's sort triangular facets
      const faces = icoFaces
        .map((f, idx) => ({
          f,
          idx,
          z: (pts3[f[0]][2] + pts3[f[1]][2] + pts3[f[2]][2]) / 3
        }))
        .sort((a, b) => a.z - b.z);

      for (const item of faces) {
        const [i, j, k] = item.f;
        const a = pts2[i], b = pts2[j], c = pts2[k];
        const shade = Math.max(0.04, Math.min(0.24, 0.13 + item.z * 0.12));
        ctx.fillStyle =
          item.idx % 2 === 0
            ? `rgba(196, 77, 41, ${shade})`
            : `rgba(22, 101, 81, ${shade * 0.9})`;
        ctx.strokeStyle = item.z > 0 ? "rgba(23, 22, 20, 0.65)" : "rgba(23, 22, 20, 0.22)";
        ctx.lineWidth = item.z > 0 ? 1.4 : 0.9;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Inner counter-rotating octahedron core
      const corePts = octVerts.map((v) => project3D(rotate3D(v, -rotX * 1.4, -rotY * 1.4), w, h, 3.8, 86));
      ctx.strokeStyle = "rgba(196, 77, 41, 0.85)";
      ctx.lineWidth = 1.3;
      for (const [i, j] of octEdges) {
        ctx.beginPath();
        ctx.moveTo(corePts[i].x, corePts[i].y);
        ctx.lineTo(corePts[j].x, corePts[j].y);
        ctx.stroke();
      }
    }

    function drawMobius(w, h) {
      const uSteps = 44;
      const vSteps = 5;
      const quads = [];
      for (let i = 0; i < uSteps; i++) {
        const u0 = (i / uSteps) * Math.PI * 2;
        const u1 = ((i + 1) / uSteps) * Math.PI * 2;
        for (let j = 0; j < vSteps; j++) {
          const v0 = -0.36 + (j / vSteps) * 0.72;
          const v1 = -0.36 + ((j + 1) / vSteps) * 0.72;
          const sample = (u, v) => {
            const r = 0.85 + v * Math.cos(u * 0.5);
            const x = r * Math.cos(u);
            const y = r * Math.sin(u);
            const z = v * Math.sin(u * 0.5);
            return rotate3D([x, y, z], rotX, rotY);
          };
          const p00 = sample(u0, v0), p10 = sample(u1, v0);
          const p11 = sample(u1, v1), p01 = sample(u0, v1);
          const zAvg = (p00[2] + p10[2] + p11[2] + p01[2]) * 0.25;
          quads.push({
            pts: [p00, p10, p11, p01].map((p) => project3D(p, w, h, 3.8, 92)),
            z: zAvg,
            uFrac: i / uSteps,
            edgeRibbon: j === 0 || j === vSteps - 1
          });
        }
      }

      quads.sort((a, b) => a.z - b.z);
      for (const q of quads) {
        const [a, b, c, d] = q.pts;
        const light = Math.max(0.08, Math.min(0.32, 0.19 + q.z * 0.14));
        ctx.fillStyle =
          Math.sin(q.uFrac * Math.PI * 2) >= 0
            ? `rgba(196, 77, 41, ${light})`
            : `rgba(22, 101, 81, ${light})`;
        ctx.strokeStyle = q.z > 0 ? "rgba(23, 22, 20, 0.42)" : "rgba(23, 22, 20, 0.16)";
        ctx.lineWidth = q.edgeRibbon ? 1.2 : 0.7;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    function drawHeroCanvas() {
      const { w, h, dpr } = resizeCanvas(heroCanvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (!dragging) {
        rotX += velX;
        rotY += velY;
        // Blend inertia smoothly back to subtle idle spin
        velX = velX * 0.96 + 0.0018 * 0.04;
        velY = velY * 0.96 + 0.0045 * 0.04;
      }
      phase4D += 0.008;

      drawBackgroundFrame(w, h);
      if (mode === "tesseract") drawTesseract(w, h);
      else if (mode === "icosahedron") drawIcosahedron(w, h);
      else drawMobius(w, h);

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
