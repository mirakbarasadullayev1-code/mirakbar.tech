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

  // ---------------- Hero Interactive 3D Sculptures (Nocturne Gold) ----------------
  const heroCanvas = document.getElementById("heroVectorCanvas");
  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    let mode = "astrolabe";
    let rotX = 0.42;
    let rotY = 0.65;
    let velX = 0.0018;
    let velY = 0.0042;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let tick = 0;

    function resizeCanvas(canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      return { w: rect.width, h: rect.height, dpr };
    }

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
      velY = dx * 0.0085;
      velX = dy * 0.0085;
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
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const x1 = p[0] * cy - p[2] * sy;
      const z1 = p[0] * sy + p[2] * cy;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const y2 = p[1] * cx - z1 * sx;
      const z2 = p[1] * sx + z1 * cx;
      return [x1, y2, z2];
    }

    function project3D(p, w, h, fov, scale) {
      const dist = fov / (fov - p[2]);
      return {
        x: w * 0.5 + p[0] * scale * dist,
        y: h * 0.5 - p[1] * scale * dist,
        z: p[2],
        s: dist
      };
    }

    // ---- Composition 1: Celestial Harmonic Astrolabe (Fibonacci Core + Crown Wave + Gyro Rings) ----
    const fibSphere = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 150; i++) {
      const y = 1 - (i / 149) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      fibSphere.push([Math.cos(theta) * r * 0.52, y * 0.52, Math.sin(theta) * r * 0.52]);
    }

    const crownPts = [];
    const crownEdges = [];
    const crownU = 60, crownV = 10;
    for (let i = 0; i < crownU; i++) {
      const u = (i / crownU) * Math.PI * 2;
      const waveR = 1.05 + 0.22 * Math.cos(5 * u);
      const waveZ = 0.28 * Math.sin(3 * u);
      for (let j = 0; j < crownV; j++) {
        const v = (j / crownV) * Math.PI * 2 + u * 2.5;
        const tube = 0.14;
        const rLocal = waveR + tube * Math.cos(v);
        crownPts.push([
          rLocal * Math.cos(u),
          rLocal * Math.sin(u),
          waveZ + tube * Math.sin(v)
        ]);
        const idx = i * crownV + j;
        crownEdges.push([idx, ((i + 1) % crownU) * crownV + j]);
        if (j % 2 === 0) crownEdges.push([idx, i * crownV + ((j + 1) % crownV)]);
      }
    }

    const innerOct = [[0.72,0,0],[-0.72,0,0],[0,0.72,0],[0,-0.72,0],[0,0,0.72],[0,0,-0.72]];
    const innerOctEdges = [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]];

    // ---- Composition 2: Lorenz Strange Attractor Flow ----
    const lorenzPts = [];
    let lx = 0.1, ly = 0, lz = 0;
    const dt = 0.0065, sigma = 10, rho = 28, beta = 8 / 3;
    for (let i = 0; i < 1600; i++) {
      const dx = sigma * (ly - lx);
      const dy = lx * (rho - lz) - ly;
      const dz = lx * ly - beta * lz;
      lx += dx * dt;
      ly += dy * dt;
      lz += dz * dt;
      if (i > 120 && i % 2 === 0) {
        lorenzPts.push([lx * 0.056, (lz - 25) * 0.056, ly * 0.056]);
      }
    }

    // ---- Composition 3: Double Helix Toroidal Ring ----
    const helixA = [], helixB = [], helixRungs = [];
    const helixSteps = 160;
    for (let i = 0; i < helixSteps; i++) {
      const t = (i / helixSteps) * Math.PI * 2;
      const turns = 7;
      const rMajor = 0.96;
      const rMinor = 0.25;
      const makeStrand = (offset) => {
        const a = turns * t + offset;
        const rr = rMajor + rMinor * Math.cos(a);
        return [rr * Math.cos(t), rr * Math.sin(t), rMinor * Math.sin(a)];
      };
      helixA.push(makeStrand(0));
      helixB.push(makeStrand(Math.PI));
      if (i % 4 === 0) helixRungs.push(i);
    }

    function drawOrbitalRings(w, h, scale) {
      const cx = w * 0.5, cy = h * 0.5;
      const rings = [
        { rx: 1.56, ry: 0.58, tilt: 0.42 + rotY * 0.18, speed: 1, color: "rgba(217, 179, 114, 0.22)", dot: "#D9B372" },
        { rx: 1.62, ry: 0.64, tilt: -0.68 - rotX * 0.22, speed: -0.75, color: "rgba(111, 179, 155, 0.20)", dot: "#6FB39B" },
        { rx: 1.38, ry: 1.38, tilt: 0, speed: 0.45, color: "rgba(244, 241, 234, 0.07)", dot: "#F4F1EA" }
      ];
      for (let idx = 0; idx < rings.length; idx++) {
        const rg = rings[idx];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rg.tilt);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, scale * rg.rx, scale * rg.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        const ang = tick * 0.015 * rg.speed + idx * 2.1;
        ctx.fillStyle = rg.dot;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * scale * rg.rx, Math.sin(ang) * scale * rg.ry, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function drawAstrolabe(w, h, scale) {
      drawOrbitalRings(w, h, scale);

      // 1. Inner rotating octahedron crystal
      const octProj = innerOct.map((v) =>
        project3D(rotate3D(v, -rotX * 0.7 + tick * 0.004, -rotY * 0.7 - tick * 0.006), w, h, 4.6, scale)
      );
      ctx.strokeStyle = "rgba(217, 179, 114, 0.42)";
      ctx.lineWidth = 1;
      for (const [i, j] of innerOctEdges) {
        ctx.beginPath();
        ctx.moveTo(octProj[i].x, octProj[i].y);
        ctx.lineTo(octProj[j].x, octProj[j].y);
        ctx.stroke();
      }

      // 2. Crown wave mesh + points
      const crownProj = crownPts.map((pt, idx) => {
        const breathe = 1 + 0.03 * Math.sin(tick * 0.02 + idx * 0.04);
        const r = rotate3D([pt[0] * breathe, pt[1] * breathe, pt[2] * breathe], rotX, rotY);
        return project3D(r, w, h, 4.6, scale);
      });

      ctx.lineWidth = 0.6;
      for (let k = 0; k < crownEdges.length; k++) {
        const a = crownProj[crownEdges[k][0]], b = crownProj[crownEdges[k][1]];
        const zAvg = (a.z + b.z) * 0.5;
        const alpha = Math.max(0.06, Math.min(0.32, 0.16 + zAvg * 0.1));
        ctx.strokeStyle = `rgba(217, 179, 114, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // 3. Combine Fibonacci core + crown points and depth-sort
      const allPts = [];
      for (let i = 0; i < fibSphere.length; i++) {
        const r = rotate3D(fibSphere[i], rotX + tick * 0.003, rotY - tick * 0.004);
        const p = project3D(r, w, h, 4.6, scale);
        allPts.push({ x: p.x, y: p.y, z: p.z, s: p.s, kind: i % 3 === 0 ? "sage" : "gold" });
      }
      for (let i = 0; i < crownProj.length; i++) {
        allPts.push({ x: crownProj[i].x, y: crownProj[i].y, z: crownProj[i].z, s: crownProj[i].s, kind: i % 5 === 0 ? "gold" : "bone" });
      }

      allPts.sort((a, b) => a.z - b.z);
      for (const p of allPts) {
        const t = Math.max(0, Math.min(1, (p.z + 1.4) / 2.8));
        const alpha = 0.22 + t * 0.76;
        if (p.kind === "gold") ctx.fillStyle = `rgba(217, 179, 114, ${alpha})`;
        else if (p.kind === "sage") ctx.fillStyle = `rgba(111, 179, 155, ${alpha})`;
        else ctx.fillStyle = `rgba(244, 241, 234, ${alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (0.85 + t * 1.15) * p.s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawLorenz(w, h, scale) {
      drawOrbitalRings(w, h, scale);
      const pts = lorenzPts.map((pt) => project3D(rotate3D(pt, rotX, rotY), w, h, 4.6, scale * 0.98));

      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const t = Math.max(0, Math.min(1, (b.z + 1.4) / 2.8));
        const pulse = Math.abs(((i - Math.floor(tick * 1.8)) % 120 + 120) % 120) < 12;
        ctx.strokeStyle = pulse
          ? `rgba(111, 179, 155, ${0.45 + t * 0.5})`
          : `rgba(217, 179, 114, ${0.12 + t * 0.34})`;
        ctx.lineWidth = pulse ? 1.5 : 0.75;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (let i = 0; i < pts.length; i += 2) {
        const p = pts[i];
        const t = Math.max(0, Math.min(1, (p.z + 1.4) / 2.8));
        ctx.fillStyle = i % 6 === 0 ? `rgba(244, 241, 234, ${0.25 + t * 0.7})` : `rgba(217, 179, 114, ${0.2 + t * 0.7})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (0.8 + t * 1.1) * p.s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawHelix(w, h, scale) {
      drawOrbitalRings(w, h, scale);
      const pA = helixA.map((pt) => project3D(rotate3D(pt, rotX, rotY), w, h, 4.6, scale));
      const pB = helixB.map((pt) => project3D(rotate3D(pt, rotX, rotY), w, h, 4.6, scale));

      // Rungs connecting the two strands
      ctx.lineWidth = 0.85;
      for (const idx of helixRungs) {
        const a = pA[idx], b = pB[idx];
        const zAvg = (a.z + b.z) * 0.5;
        ctx.strokeStyle = `rgba(244, 241, 234, ${Math.max(0.1, Math.min(0.42, 0.22 + zAvg * 0.14))})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      const renderStrand = (arr, rgb) => {
        for (let i = 0; i < arr.length; i++) {
          const a = arr[i], b = arr[(i + 1) % arr.length];
          const t = Math.max(0, Math.min(1, (a.z + 1.3) / 2.6));
          ctx.strokeStyle = `rgba(${rgb}, ${0.2 + t * 0.55})`;
          ctx.lineWidth = 1.2 * a.s;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.fillStyle = `rgba(${rgb}, ${0.3 + t * 0.68})`;
          ctx.beginPath();
          ctx.arc(a.x, a.y, (1.1 + t * 1.1) * a.s, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      renderStrand(pA, "217, 179, 114");
      renderStrand(pB, "111, 179, 155");
    }

    function drawHeroCanvas() {
      const { w, h, dpr } = resizeCanvas(heroCanvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (!dragging) {
        rotX += velX;
        rotY += velY;
        velX = velX * 0.96 + 0.0014 * 0.04;
        velY = velY * 0.96 + 0.0038 * 0.04;
      }
      tick += 1;

      const scale = Math.min(w, h) * 0.27;
      if (mode === "astrolabe") drawAstrolabe(w, h, scale);
      else if (mode === "lorenz") drawLorenz(w, h, scale);
      else drawHelix(w, h, scale);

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
      const lang = window.SITE_I18N ? window.SITE_I18N.getLang() : "en";
      const rankLabels = {
        en: ["2 (Full)", "1 (Collapsed)"],
        az: ["2 (Tam)", "1 (Natamam)"],
        ru: ["2 (Полный)", "1 (Вырожденный)"]
      }[lang] || ["2 (Full)", "1 (Collapsed)"];
      const rank = Math.abs(det) > 1e-6 ? rankLabels[0] : (a || b || c || d ? rankLabels[1] : "0");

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
      pctx.strokeStyle = "rgba(244, 241, 234, 0.15)";
      pctx.lineWidth = 1;
      pctx.beginPath();
      pctx.moveTo(0, cy);
      pctx.lineTo(w, cy);
      pctx.moveTo(cx, 0);
      pctx.lineTo(cx, h);
      pctx.stroke();

      // Transformed span grid
      pctx.strokeStyle = "rgba(217, 179, 114, 0.22)";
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

      pctx.fillStyle = Math.abs(det) < 1e-6 ? "rgba(217, 143, 84, 0.22)" : "rgba(111, 179, 155, 0.18)";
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

      vec(v1, "#D9B372", `î'(${a}, ${c})`);
      vec(v2, "#6FB39B", `ĵ'(${b}, ${d})`);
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
    window.addEventListener("site:langchange", renderMatrixSandbox);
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
  const phaseDataByLang = {
    en: {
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
    },
    az: {
      "0": {
        badge: "MƏRHƏLƏ 0 · KOMPÜTER SAVADLILIĞI",
        title: "Aparat quruluşu, sürətli yazı və iş mühiti",
        summary: "Böyük layihələrə keçməzdən əvvəl alətlərə tam hakim olmaq: CPU/RAM/SSD məntiqi, klaviaturaya baxmadan yazı (>40–50 WPM), zsh terminalı, Git/GitHub və VS Code.",
        modules: [
          ["01.01 Kompüterin arxitekturası və ƏS", "CPU iş prinsipi, RAM və SSD fərqi, ikilik sistem və əməliyyat sistemi nüvəsi"],
          ["01.02 Sürətli yazı və klaviatura vərdişləri", "Klaviaturaya baxmadan yazmaq və əsas qısayollar"],
          ["01.03 Terminal və Shell əsasları", "macOS/Linux zsh mühitində fayllar, axınlar (pipes) və icazələrlə iş"],
          ["01.04 Sıfırdan Git və GitHub", "Commit tarixçəsi, branch-lər, uzaq repozitoriya ilə sinxronizasiya"],
          ["01.05 İş mühiti və alətlər", "VS Code tənzimləmələri, linterlər, formatlayıcılar və Homebrew"]
        ]
      },
      "1": {
        badge: "MƏRHƏLƏ 1 · PROQRAMLAŞDIRMA ƏSASLARI",
        title: "Python sintaksisi, xəta təhlili və 10 kiçik layihə",
        summary: "Məsələni hissələrə bölməyi öyrənmək, psevdokod yazmaq, Python verilən strukturlarını tətbiq etmək və 10 müstəqil CLI/API proqramı hazırlamaq.",
        modules: [
          ["02.01 Proqramçı düşüncəsi", "Problemi alt-məsələlərə bölmək, alqoritmik addımlar və məntiq"],
          ["02.02 Python əsasları və ilk proqramlar", "Verilən tipləri, dövrlər, funksiyalar, lüğətlər və fayllarla iş"],
          ["02.03 Xətaların tapılması (Debug)", "Traceback oxumaq və kənar halları yoxlamaq vərdişi"],
          ["02.04 10 Praktiki Python layihəsi", "Valyuta çeviricisindən parol generatoru və Markdown avtomatlaşdırmasına qədər"]
        ]
      },
      "2": {
        badge: "MƏRHƏLƏ 2 · KOMPÜTER ELMLƏRİNİN ÖZƏYİ",
        title: "Verilən strukturları, C-də yaddaş, ƏS və şəbəkələr",
        summary: "Python kimi yüksək səviyyəli dillərin altında nə baş verdiyini anlamaq: Stack və Heap, C-də göstəricilər, Big-O qiymətləndirməsi, virtual yaddaş və TCP/IP + HTTP.",
        modules: [
          ["03.01 Verilən strukturları və alqoritmlər", "Big-O mürəkkəbliyi, massivlər, bağlı siyahılar, heş-cədvəllər, ağaclar"],
          ["03.02 Kodun aparatda icrası (C və yaddaş)", "Kompilyatorlar, göstəricilər, malloc/free və yaddaş idarəetməsi"],
          ["03.03 Əməliyyat sistemləri", "Proseslər, axınlar (threads), paralellik, virtual yaddaş və sistem çağırışları"],
          ["03.04 Kompüter şəbəkələri və Veb", "IP, TCP/UDP, DNS, HTTP/HTTPS, REST API və JSON"]
        ]
      },
      "3": {
        badge: "MƏRHƏLƏ 3 · KURSLAR VƏ C++ HAZIRLIĞI",
        title: "Harvard CS50x, MIT Missing Semester və 2-ci kursa keçid",
        summary: "Dünyanın aparıcı açıq proqramları ilə yanaşı, JetBrains CLion üzərindən HITSZ-in 2-ci kurs C++ OOP və Verilən Strukturları fənlərinə hazırlıq.",
        modules: [
          ["04.01 Seçilmiş açıq kurslar", "Harvard CS50x, MIT Missing Semester, OSSU və TeachYourselfCS"],
          ["04.02 Texniki kanallar və kitablar", "3Blue1Brown, Ben Eater, Computerphile, NeetCode və ThePrimeagen"],
          ["04.03 Təcrübə platformaları", "Exercism, LeetCode, freeCodeCamp və HackerRank"],
          ["04.04 GitHub Student Pack və C++ keçidi", "JetBrains CLion, Copilot və C++-da göstəricilər/OOP üzrə ilkin məşqlər"]
        ]
      },
      "4": {
        badge: "MƏRHƏLƏ 4 · DAVAMLI PRAKTİKA",
        title: "Nəzəriyyədən real layihələrə və həftəlik rejim",
        summary: "80/20 layihə prinsipi (daha çox kod, daha az passiv video), Feynman metodu və həftəlik 10–20 saatlıq praktik cədvəl.",
        modules: [
          ["05.01 Passiv öyrənmədən real koda", "Rəsmi sənədlərdən istifadə və müstəqil layihə qurmaq"],
          ["05.02 Həftəlik dərs və praktika balansı", "HITSZ riyaziyyat/fizika mühazirələri ilə axşam kodlaşdırmasının planlanması"]
        ]
      }
    },
    ru: {
      "0": {
        badge: "ЭТАП 0 · ВЛАДЕНИЕ КОМПЬЮТЕРОМ",
        title: "Архитектура ПК, скорость печати и рабочая среда",
        summary: "База перед большой разработкой: как устроены CPU/RAM/SSD, слепая печать (>40–50 WPM), терминал zsh, Git/GitHub и настройка VS Code.",
        modules: [
          ["01.01 Архитектура железа и ОС", "Как работает процессор, память RAM vs SSD, двоичная логика и ядро ОС"],
          ["01.02 Слепая печать и горячие клавиши", "Набор текста не глядя на клавиатуру и быстрая навигация"],
          ["01.03 Терминал и Shell", "Работа в macOS/Linux zsh, конвейеры (pipes), файлы и права доступа"],
          ["01.04 Git и GitHub с нуля", "История коммитов, ветки, удалённый репозиторий и публикация кода"],
          ["01.05 Среда разработки", "Настройка VS Code, линтеров, форматтеров и Homebrew"]
        ]
      },
      "1": {
        badge: "ЭТАП 1 · ОСНОВЫ ПРОГРАММИРОВАНИЯ",
        title: "Ядро Python, отладка и 10 практических проектов",
        summary: "Развитие алгоритмического мышления через декомпозицию, псевдокод, структуры данных Python, разбор ошибок и 10 небольших CLI/API программ.",
        modules: [
          ["02.01 Алгоритмическое мышление", "Разбиение задачи на шаги, псевдокод и поиск инвариантов"],
          ["02.02 Основы Python и первые утилиты", "Типы данных, циклы, функции, словари, списки и работа с файлами"],
          ["02.03 Отладка и поиск ошибок", "Чтение traceback, проверка граничных условий и пошаговый разбор"],
          ["02.04 10 последовательных мини-проектов", "От конвертера валют и генератора паролей до автоматизации Markdown"]
        ]
      },
      "2": {
        badge: "ЭТАП 2 · ОСНОВЫ COMPUTER SCIENCE",
        title: "Структуры данных, память в C, ОС и сети",
        summary: "Понимание того, что скрыто за высокоуровневым кодом: стек и куча, указатели в C, оценка сложности Big-O, виртуальная память и TCP/IP + HTTP.",
        modules: [
          ["03.01 Структуры данных и алгоритмы", "Big-O, массивы, связные списки, хеш-таблицы, деревья и сортировки"],
          ["03.02 Работа кода с памятью (C)", "Компиляторы, указатели, malloc/free и устройство стека"],
          ["03.03 Операционные системы", "Процессы, потоки, конкурентность, виртуальная память и системные вызовы"],
          ["03.04 Сети и веб-протоколы", "IP, TCP/UDP, DNS, HTTP/HTTPS, REST API и JSON"]
        ]
      },
      "3": {
        badge: "ЭТАП 3 · КУРСЫ И МОСТ К C++",
        title: "Harvard CS50x, MIT Missing Semester и подготовка ко 2 курсу HITSZ",
        summary: "Сочетание сильнейших мировых курсов и ранней практики в JetBrains CLion перед профильными предметами 2-го курса HITSZ (ООП на C++ и структуры данных).",
        modules: [
          ["04.01 Опорные курсы", "Harvard CS50x, MIT Missing Semester, OSSU и TeachYourselfCS"],
          ["04.02 Каналы и книги", "3Blue1Brown, Ben Eater, Computerphile, NeetCode и ThePrimeagen"],
          ["04.03 Интерактивная практика", "Exercism, LeetCode, freeCodeCamp и HackerRank"],
          ["04.04 GitHub Student Pack и C++", "JetBrains CLion, Copilot и ранняя проработка указателей и ООП на C++"]
        ]
      },
      "4": {
        badge: "ЭТАП 4 · СИСТЕМА ПРАКТИКИ",
        title: "Проектный подход и недельный ритм",
        summary: "Правило 80/20 в пользу собственного кода вместо бесконечных видеоуроков, метод Фейнмана и чёткое расписание на 10–20 часов практики в неделю.",
        modules: [
          ["05.01 От уроков к самостоятельной разработке", "Работа с официальной документацией и решение задач без подсказок"],
          ["05.02 Недельный баланс учёбы и кода", "Сочетание лекций по математике/физике в HITSZ с вечерней практикой"]
        ]
      }
    }
  };

  const phaseDetailEl = document.getElementById("phaseDetail");
  let activePhase = "0";
  function renderPhase(key) {
    activePhase = key;
    const lang = window.SITE_I18N ? window.SITE_I18N.getLang() : "en";
    const table = phaseDataByLang[lang] || phaseDataByLang.en;
    const d = table[key];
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
  window.addEventListener("site:langchange", () => {
    if (phaseDetailEl) renderPhase(activePhase);
  });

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

  // ---------------- Smooth Inertia Scroll & Section Reveals ----------------
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll Progress Bar
  const progressBar = document.getElementById("scrollProgress");
  function updateProgress() {
    if (!progressBar) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    progressBar.style.width = `${pct.toFixed(2)}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Smooth Reveal on Scroll
  const revealTargets = document.querySelectorAll(".section-header, .card, .sandbox-panel, .lab-card, .meta-strip");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    revealTargets.forEach((el, idx) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${(idx % 3) * 65}ms`;
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // Smooth Wheel Inertia & Eased Anchor Navigation
  if (!prefersReducedMotion) {
    let targetScroll = window.scrollY;
    let currentScroll = window.scrollY;
    let scrollingRaf = null;

    function animateScroll() {
      const diff = targetScroll - currentScroll;
      if (Math.abs(diff) < 0.45) {
        currentScroll = targetScroll;
        window.scrollTo(0, targetScroll);
        scrollingRaf = null;
        return;
      }
      currentScroll += diff * 0.115;
      window.scrollTo(0, currentScroll);
      scrollingRaf = requestAnimationFrame(animateScroll);
    }

    window.addEventListener(
      "wheel",
      (e) => {
        if (backdrop?.classList.contains("is-open") || e.ctrlKey || e.metaKey) return;
        if (Math.abs(e.deltaY) < 0.5) return;
        e.preventDefault();
        if (!scrollingRaf) {
          currentScroll = window.scrollY;
          targetScroll = window.scrollY;
        }
        const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        targetScroll = Math.max(0, Math.min(maxY, targetScroll + e.deltaY * 1.05));
        if (!scrollingRaf) scrollingRaf = requestAnimationFrame(animateScroll);
      },
      { passive: false }
    );

    window.addEventListener(
      "scroll",
      () => {
        if (!scrollingRaf) {
          currentScroll = window.scrollY;
          targetScroll = window.scrollY;
        }
      },
      { passive: true }
    );

    // Smooth anchor links (#about, #labs, etc.)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const id = anchor.getAttribute("href");
        if (!id || id === "#") return;
        const target = id === "#top" ? document.body : document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const headerOffset = 72;
        const destY = id === "#top" ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);
        currentScroll = window.scrollY;
        targetScroll = destY;
        if (!scrollingRaf) scrollingRaf = requestAnimationFrame(animateScroll);
      });
    });
  }
})();
