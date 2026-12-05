/* ==========================================================================
   ML & AI Atlas — Main Application Logic & Interactive Playgrounds
   ========================================================================== */

(function () {
  "use strict";

  const ML = window.ML_DATA;
  const VISION = window.VISION_DATA;
  const LLM = window.LLM_DATA;
  const CHARTS = window.ATLAS_CHARTS;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const THEME_KEY = "ml-ai-atlas.theme.v1";
  const redrawHandlers = [];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function registerRedraw(fn) {
    redrawHandlers.push(fn);
  }

  function redrawAll() {
    redrawHandlers.forEach((fn) => {
      try {
        fn();
      } catch (_) {}
    });
  }

  function getProviderColor(providerId, isDark) {
    const p = LLM.providers.find((x) => x.id === providerId);
    if (!p) return isDark ? "#38bdf8" : "#0f5c6e";
    return isDark ? p.colorDark : p.colorLight;
  }

  /* ------------------------------------------------------------------------
     Theme & Navigation
     ------------------------------------------------------------------------ */
  function initTheme() {
    const btn = $("#theme-toggle-btn");
    const label = $("#theme-toggle-label");
    let saved = null;
    try {
      saved = window.localStorage.getItem(THEME_KEY);
    } catch (_) {}

    function apply(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (label) label.textContent = theme === "dark" ? "ライト" : "ダーク";
      try {
        window.localStorage.setItem(THEME_KEY, theme);
      } catch (_) {}
      redrawAll();
    }

    apply(saved === "dark" ? "dark" : "light");

    if (btn) {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme");
        apply(cur === "dark" ? "light" : "dark");
      });
    }
  }

  function initNavigation() {
    const menuBtn = $("#mobile-menu-btn");
    const nav = $("#main-nav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      $$(".nav-link", nav).forEach((link) => {
        link.addEventListener("click", () => {
          nav.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const navLinks = $$(".nav-link");
    const sections = navLinks
      .map((a) => $(a.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = "#" + entry.target.id;
            navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
          });
        },
        { rootMargin: "-25% 0px -65% 0px" }
      );
      sections.forEach((s) => io.observe(s));
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(redrawAll, 120);
    });
  }

  /* ------------------------------------------------------------------------
     Detail Modal Utility
     ------------------------------------------------------------------------ */
  function openDetailModal(title, subtitle, bodyHtml) {
    const backdrop = $("#detail-modal-backdrop");
    $("#detail-modal-title").textContent = title;
    $("#detail-modal-sub").textContent = subtitle || "";
    $("#detail-modal-body").innerHTML = bodyHtml;
    backdrop.hidden = false;
    $("#detail-modal-close").focus();
  }

  function initModals() {
    const detailBackdrop = $("#detail-modal-backdrop");
    const detailClose = $("#detail-modal-close");
    if (detailClose) detailClose.addEventListener("click", () => (detailBackdrop.hidden = true));
    if (detailBackdrop) {
      detailBackdrop.addEventListener("click", (e) => {
        if (e.target === detailBackdrop) detailBackdrop.hidden = true;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Section 01: ML Methods Taxonomy & Interactive Playgrounds
     ------------------------------------------------------------------------ */
  function initMlSection() {
    const useCaseChips = $("#usecase-chips");
    const useCaseOutput = $("#usecase-output");
    const catChips = $("#ml-category-chips");
    const searchInput = $("#ml-search-input");
    const grid = $("#ml-methods-grid");

    // 1) Purpose / Use-case recommender
    if (useCaseChips && useCaseOutput) {
      let activeUc = ML.useCases[0].id;
      function renderUseCases() {
        useCaseChips.innerHTML = ML.useCases.map(
          (u) =>
            `<button type="button" class="chip-btn ${u.id === activeUc ? "is-active" : ""}" data-uc="${u.id}">${escapeHtml(u.label)}</button>`
        ).join("");
        const uc = ML.useCases.find((u) => u.id === activeUc) || ML.useCases[0];
        useCaseOutput.innerHTML = `<strong>推奨アプローチ：</strong>${escapeHtml(uc.recommended.join(" / "))}<br />${escapeHtml(uc.summary)}`;
        $$(".chip-btn", useCaseChips).forEach((b) =>
          b.addEventListener("click", () => {
            activeUc = b.dataset.uc;
            renderUseCases();
          })
        );
      }
      renderUseCases();
    }

    // 2) Method Taxonomy Grid
    let activeCat = "all";
    let query = "";

    function renderCatChips() {
      catChips.innerHTML = ML.categories.map(
        (c) =>
          `<button type="button" class="chip-btn ${c.id === activeCat ? "is-active" : ""}" data-cat="${c.id}">${escapeHtml(c.label)}</button>`
      ).join("");
      $$(".chip-btn", catChips).forEach((b) =>
        b.addEventListener("click", () => {
          activeCat = b.dataset.cat;
          renderCatChips();
          renderGrid();
        })
      );
    }

    function openMethodDetail(m) {
      const html = `
        <p style="font-size:0.92rem;color:var(--text-secondary);margin-bottom:12px;">${escapeHtml(m.shortDesc)}</p>
        <div class="detail-kv-grid">
          <div class="detail-kv"><div class="detail-kv-label">分類</div><div class="detail-kv-val">${escapeHtml(m.categoryLabel)}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">主な登場年</div><div class="detail-kv-val mono">${escapeHtml(m.year)}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">計算コスト</div><div class="detail-kv-val">${escapeHtml(m.complexity)}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">解釈性</div><div class="detail-kv-val">${escapeHtml(m.interpretability)}</div></div>
        </div>
        <h4 style="font-size:0.92rem;margin-top:14px;">強み・得意領域</h4>
        <ul class="detail-list">${m.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
        <h4 style="font-size:0.92rem;margin-top:14px;">注意点・トレードオフ</h4>
        <ul class="detail-list">${m.tradeoffs.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
        <div class="detail-kv" style="margin-top:14px;">
          <div class="detail-kv-label">代表的な実務ユースケース</div>
          <div class="detail-kv-val" style="font-weight:600;">${escapeHtml(m.typicalUse)}</div>
        </div>
      `;
      openDetailModal(m.name, m.en, html);
    }

    function renderGrid() {
      const q = query.trim().toLowerCase();
      const filtered = ML.methods.filter((m) => {
        if (activeCat !== "all" && m.category !== activeCat) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.en.toLowerCase().includes(q) ||
          m.shortDesc.toLowerCase().includes(q) ||
          m.typicalUse.toLowerCase().includes(q)
        );
      });

      const countEl = $("#ml-count-label");
      if (countEl) countEl.textContent = `${filtered.length} / ${ML.methods.length} 手法を表示中`;

      if (!filtered.length) {
        grid.innerHTML = `<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">該当する手法が見つかりませんでした。検索語を変更してみてください。</div>`;
        return;
      }

      const tagMap = {
        supervised: "tag-teal",
        unsupervised: "tag-amber",
        ssl: "tag-emerald",
        deep: "tag-warm",
        rl: "tag-teal"
      };

      grid.innerHTML = filtered
        .map(
          (m) => `
          <article class="ml-card" tabindex="0" role="button" data-method-id="${m.id}">
            <div class="ml-card-top">
              <span class="tag ${tagMap[m.category] || ""}">${escapeHtml(m.categoryLabel)}</span>
              <span class="ml-card-year">${escapeHtml(m.year)}</span>
            </div>
            <div>
              <h3 class="ml-card-title">${escapeHtml(m.name)}</h3>
              <div class="ml-card-en">${escapeHtml(m.en)}</div>
            </div>
            <p class="ml-card-desc">${escapeHtml(m.shortDesc)}</p>
            <div class="ml-card-meta">
              <span>解釈性：${escapeHtml(m.interpretability)}</span>
              <span class="ml-card-more">詳細を見る →</span>
            </div>
          </article>
        `
        )
        .join("");

      $$(".ml-card", grid).forEach((card) => {
        const open = () => {
          const item = ML.methods.find((x) => x.id === card.dataset.methodId);
          if (item) openMethodDetail(item);
        };
        card.addEventListener("click", open);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        });
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        query = e.target.value;
        renderGrid();
      });
    }

    renderCatChips();
    renderGrid();

    // 3) Interactive Decision Boundary Simulator
    initDecisionBoundaryLab();

    // 4) Interactive Bias-Variance / Overfitting Lab
    initOverfitLab();

    return { openMethodDetail };
  }

  function makeSeededRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function initDecisionBoundaryLab() {
    const canvas = $("#lab-boundary-canvas");
    const datasetSel = $("#lab-dataset-select");
    const modelSel = $("#lab-model-select");
    const paramSlider = $("#lab-param-slider");
    const paramLabel = $("#lab-param-label");
    const paramVal = $("#lab-param-val");
    const accEl = $("#lab-acc-val");
    const noteEl = $("#lab-boundary-note");
    const regenBtn = $("#lab-regen-btn");
    if (!canvas) return;

    let seed = 42;
    let points = [];

    function generateDataset(type) {
      const rand = makeSeededRand(seed);
      const pts = [];
      const gauss = () => {
        const u = Math.max(1e-6, rand());
        const v = rand();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      };
      const n = 96;
      for (let i = 0; i < n; i++) {
        const label = i < n / 2 ? 1 : 0;
        let x = 0;
        let y = 0;
        if (type === "moons") {
          const t = rand() * Math.PI;
          if (label === 1) {
            x = Math.cos(t) * 0.58 - 0.16 + gauss() * 0.11;
            y = Math.sin(t) * 0.58 - 0.12 + gauss() * 0.11;
          } else {
            x = 0.28 - Math.cos(t) * 0.58 + gauss() * 0.11;
            y = 0.12 - Math.sin(t) * 0.58 + gauss() * 0.11;
          }
        } else if (type === "circles") {
          const ang = rand() * Math.PI * 2;
          const rad = label === 1 ? 0.25 + rand() * 0.17 : 0.62 + rand() * 0.18;
          x = Math.cos(ang) * rad + gauss() * 0.05;
          y = Math.sin(ang) * rad + gauss() * 0.05;
        } else if (type === "xor") {
          const qx = rand() > 0.5 ? 1 : -1;
          const qy = label === 1 ? qx : -qx;
          x = qx * 0.45 + gauss() * 0.18;
          y = qy * 0.45 + gauss() * 0.18;
        } else {
          // linear
          const sign = label === 1 ? 1 : -1;
          x = sign * 0.36 + gauss() * 0.26;
          y = sign * 0.28 + gauss() * 0.28;
        }
        pts.push({
          x: Math.max(-0.92, Math.min(0.92, x)),
          y: Math.max(-0.92, Math.min(0.92, y)),
          label
        });
      }
      return pts;
    }

    function buildPredictor(modelType, param) {
      if (modelType === "linear") {
        // Simple logistic regression gradient descent
        let w1 = 0, w2 = 0, b = 0;
        const lr = 0.6;
        const reg = 0.01 * (11 - param);
        for (let iter = 0; iter < 180; iter++) {
          let g1 = 0, g2 = 0, gb = 0;
          for (const p of points) {
            const pred = 1 / (1 + Math.exp(-(w1 * p.x + w2 * p.y + b)));
            const diff = pred - p.label;
            g1 += diff * p.x;
            g2 += diff * p.y;
            gb += diff;
          }
          w1 -= lr * (g1 / points.length + reg * w1);
          w2 -= lr * (g2 / points.length + reg * w2);
          b -= lr * (gb / points.length);
        }
        return (x, y) => 1 / (1 + Math.exp(-(w1 * x + w2 * y + b)));
      }

      if (modelType === "knn") {
        const k = Math.max(1, Math.min(25, Math.round(param * 2 - 1)));
        return (x, y) => {
          const dists = points.map((p) => ({
            d: (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y),
            l: p.label
          }));
          dists.sort((a, b) => a.d - b.d);
          let s = 0;
          for (let i = 0; i < k; i++) s += dists[i].l;
          return s / k;
        };
      }

      if (modelType === "rbf") {
        // Nadaraya-Watson RBF Kernel classifier
        const gamma = 1.5 + param * 2.2;
        return (x, y) => {
          let num = 0;
          let den = 0;
          for (const p of points) {
            const d2 = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
            const w = Math.exp(-gamma * d2);
            num += w * p.label;
            den += w;
          }
          return den > 1e-12 ? num / den : 0.5;
        };
      }

      // Axis-aligned decision tree (greedy Gini split up to depth)
      const maxDepth = Math.max(1, Math.min(6, Math.round(param / 2)));
      function buildTree(subset, depth) {
        const ones = subset.filter((p) => p.label === 1).length;
        const prob = subset.length ? ones / subset.length : 0.5;
        if (depth >= maxDepth || subset.length < 6 || prob === 0 || prob === 1) {
          return { leaf: true, prob };
        }
        let bestGini = Infinity;
        let bestSplit = null;
        for (const axis of ["x", "y"]) {
          for (let t = -0.8; t <= 0.8; t += 0.12) {
            const left = subset.filter((p) => p[axis] <= t);
            const right = subset.filter((p) => p[axis] > t);
            if (left.length < 2 || right.length < 2) continue;
            const pL = left.filter((p) => p.label === 1).length / left.length;
            const pR = right.filter((p) => p.label === 1).length / right.length;
            const g =
              (left.length / subset.length) * (1 - pL * pL - (1 - pL) * (1 - pL)) +
              (right.length / subset.length) * (1 - pR * pR - (1 - pR) * (1 - pR));
            if (g < bestGini) {
              bestGini = g;
              bestSplit = { axis, t, left, right };
            }
          }
        }
        if (!bestSplit) return { leaf: true, prob };
        return {
          leaf: false,
          axis: bestSplit.axis,
          t: bestSplit.t,
          left: buildTree(bestSplit.left, depth + 1),
          right: buildTree(bestSplit.right, depth + 1)
        };
      }
      const tree = buildTree(points, 0);
      function evalTree(node, x, y) {
        if (node.leaf) return node.prob;
        const v = node.axis === "x" ? x : y;
        return v <= node.t ? evalTree(node.left, x, y) : evalTree(node.right, x, y);
      }
      return (x, y) => evalTree(tree, x, y);
    }

    function updateBoundary() {
      const ds = datasetSel.value;
      const mt = modelSel.value;
      const pv = parseInt(paramSlider.value, 10);

      if (mt === "linear") {
        paramLabel.textContent = "正則化の弱さ (C)";
        paramVal.textContent = `C = ${pv}`;
      } else if (mt === "knn") {
        const k = Math.max(1, pv * 2 - 1);
        paramLabel.textContent = "近傍数 (k)";
        paramVal.textContent = `k = ${k}`;
      } else if (mt === "rbf") {
        paramLabel.textContent = "RBF 帯域幅 (γ)";
        paramVal.textContent = `γ = ${(1.5 + pv * 2.2).toFixed(1)}`;
      } else {
        paramLabel.textContent = "木の最大深さ";
        paramVal.textContent = `depth = ${Math.max(1, Math.min(6, Math.round(pv / 2)))}`;
      }

      const pred = buildPredictor(mt, pv);
      CHARTS.drawDecisionBoundary(canvas, points, pred);

      let correct = 0;
      for (const p of points) {
        if ((pred(p.x, p.y) >= 0.5 ? 1 : 0) === p.label) correct++;
      }
      const acc = (correct / points.length) * 100;
      accEl.textContent = acc.toFixed(1) + "%";

      const notes = {
        linear: "線形境界のみ引くため、同心円や XOR のような非線形分布では精度が頭打ちになります。",
        knn: "k が小さいと局所ノイズに過学習し複雑な島ができ、k を増やすと境界が滑らかになります。",
        rbf: "RBF カーネルは曲線的な非線形境界を滑らかに分離でき、γ を上げると局所フィットが強まります。",
        tree: "軸に平行な階段状の分割を行います。深さを増やすと XOR や同心円も階段で近似できます。"
      };
      noteEl.textContent = notes[mt];
    }

    function regenerate() {
      points = generateDataset(datasetSel.value);
      updateBoundary();
    }

    datasetSel.addEventListener("change", regenerate);
    modelSel.addEventListener("change", updateBoundary);
    paramSlider.addEventListener("input", updateBoundary);
    if (regenBtn) {
      regenBtn.addEventListener("click", () => {
        seed += 17;
        regenerate();
      });
    }

    regenerate();
    registerRedraw(updateBoundary);
  }

  function initOverfitLab() {
    const canvas = $("#lab-overfit-canvas");
    const degSlider = $("#lab-deg-slider");
    const degVal = $("#lab-deg-val");
    const regSlider = $("#lab-reg-slider");
    const regVal = $("#lab-reg-val");
    const trainRmseEl = $("#lab-train-rmse");
    const testRmseEl = $("#lab-test-rmse");
    const stateEl = $("#lab-fit-state");
    if (!canvas) return;

    const trueY = (x) => Math.sin(x * Math.PI * 0.95) * 0.85 + 0.2 * x;
    const rand = makeSeededRand(108);
    const gauss = () => {
      const u = Math.max(1e-6, rand());
      const v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };

    const trainPts = [];
    for (let i = 0; i < 16; i++) {
      const x = -0.92 + (i / 15) * 1.84 + (rand() - 0.5) * 0.05;
      trainPts.push({ x, y: trueY(x) + gauss() * 0.22 });
    }
    const testPts = [];
    for (let i = 0; i < 24; i++) {
      const x = -0.9 + (i / 23) * 1.8;
      testPts.push({ x, y: trueY(x) + gauss() * 0.22 });
    }

    function solveLinearSystem(A, b) {
      const n = b.length;
      const M = A.map((row, i) => [...row, b[i]]);
      for (let col = 0; col < n; col++) {
        let piv = col;
        for (let r = col + 1; r < n; r++) {
          if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
        }
        [M[col], M[piv]] = [M[piv], M[col]];
        const div = M[col][col] || 1e-10;
        for (let j = col; j <= n; j++) M[col][j] /= div;
        for (let r = 0; r < n; r++) {
          if (r === col) continue;
          const f = M[r][col];
          for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
        }
      }
      return M.map((row) => row[n]);
    }

    function updateOverfit() {
      const deg = parseInt(degSlider.value, 10);
      const regExp = parseFloat(regSlider.value); // -6 to 0
      const lambda = regExp <= -5.9 ? 0 : Math.pow(10, regExp);

      degVal.textContent = `${deg} 次`;
      regVal.textContent = lambda === 0 ? "0 (なし)" : lambda.toExponential(1);

      const m = deg + 1;
      const XtX = Array.from({ length: m }, () => Array(m).fill(0));
      const Xty = Array(m).fill(0);

      for (const pt of trainPts) {
        const feats = [1];
        for (let k = 1; k <= deg; k++) feats.push(Math.pow(pt.x, k));
        for (let i = 0; i < m; i++) {
          Xty[i] += feats[i] * pt.y;
          for (let j = 0; j < m; j++) {
            XtX[i][j] += feats[i] * feats[j];
          }
        }
      }
      for (let i = 1; i < m; i++) XtX[i][i] += lambda + 1e-9;
      XtX[0][0] += 1e-9;

      const w = solveLinearSystem(XtX, Xty);
      const predY = (x) => {
        let y = 0;
        let xp = 1;
        for (let k = 0; k < w.length; k++) {
          y += w[k] * xp;
          xp *= x;
        }
        return y;
      };

      CHARTS.drawOverfitCurve(canvas, trainPts, testPts, predY, trueY);

      const rmse = (pts) =>
        Math.sqrt(pts.reduce((acc, p) => acc + Math.pow(predY(p.x) - p.y, 2), 0) / pts.length);

      const tr = rmse(trainPts);
      const te = rmse(testPts);
      trainRmseEl.textContent = tr.toFixed(3);
      testRmseEl.textContent = te.toFixed(3);

      if (deg <= 2) {
        stateEl.textContent = "過小適合 (高バイアス)";
        stateEl.style.color = "var(--accent-amber)";
      } else if (te > tr * 1.45 || te > 0.36) {
        stateEl.textContent = "過学習 (高バリアンス)";
        stateEl.style.color = "var(--accent-warm)";
      } else {
        stateEl.textContent = "良好な汎化バランス";
        stateEl.style.color = "var(--accent-emerald)";
      }
    }

    degSlider.addEventListener("input", updateOverfit);
    regSlider.addEventListener("input", updateOverfit);
    updateOverfit();
    registerRedraw(updateOverfit);
  }

  /* ------------------------------------------------------------------------
     Section 02: OSS Vision Benchmarks (ImageNet-1k / SSL & Zero-Shot / COCO)
     ------------------------------------------------------------------------ */
  function initVisionSection() {
    const tabBtns = $$("#vision-tab-bar .tab-btn");
    const familyWrap = $("#vision-family-chips");
    const searchInput = $("#vision-search-input");
    const sortSel = $("#vision-sort-select");
    const canvas = $("#vision-scatter-canvas");
    const tooltip = $("#vision-chart-tooltip");
    const legendEl = $("#vision-chart-legend");
    const chartTitleEl = $("#vision-chart-title");
    const chartSubEl = $("#vision-chart-sub");
    const tableHead = $("#vision-table-head");
    const tableBody = $("#vision-table-body");

    let activeTab = "classification";
    let activeFamily = "all";
    let query = "";
    let sortKey = "score_desc";
    let hitPoints = [];

    function familyColor(fam, pal) {
      if (fam.includes("ViT") || fam.includes("Transformer") || fam.includes("ゼロショット")) return pal.teal;
      if (fam.includes("CNN") || fam.includes("自己教師あり")) return pal.warm;
      if (fam.includes("Hybrid")) return pal.emerald;
      return pal.amber;
    }

    function openVisionDetail(item, tab) {
      let kv = "";
      let desc = "";
      if (tab === "classification") {
        kv = `
          <div class="detail-kv"><div class="detail-kv-label">ImageNet-1k Top-1</div><div class="detail-kv-val mono">${item.top1.toFixed(2)}%</div></div>
          <div class="detail-kv"><div class="detail-kv-label">パラメータ数</div><div class="detail-kv-val mono">${item.paramsM}M</div></div>
          <div class="detail-kv"><div class="detail-kv-label">入力解像度 / 年代</div><div class="detail-kv-val mono">${escapeHtml(item.resolution)} · ${item.year}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">ライセンス</div><div class="detail-kv-val">${escapeHtml(item.license)}</div></div>
        `;
        desc = `
          <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:10px;">${escapeHtml(item.note)}</p>
          <div class="detail-kv"><div class="detail-kv-label">事前学習レシピ</div><div class="detail-kv-val" style="font-weight:600;">${escapeHtml(item.pretraining)}</div></div>
          <div class="detail-kv" style="margin-top:8px;"><div class="detail-kv-label">おすすめ用途</div><div class="detail-kv-val" style="font-weight:600;">${escapeHtml(item.bestFor)}</div></div>
        `;
      } else if (tab === "ssl") {
        kv = `
          <div class="detail-kv"><div class="detail-kv-label">${escapeHtml(item.metric)}</div><div class="detail-kv-val mono">${item.score.toFixed(1)}%</div></div>
          <div class="detail-kv"><div class="detail-kv-label">パラメータ数</div><div class="detail-kv-val mono">${item.paramsM >= 1000 ? (item.paramsM / 1000).toFixed(1) + "B" : item.paramsM + "M"}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">開発元 / 年代</div><div class="detail-kv-val">${escapeHtml(item.org)} (${item.year})</div></div>
          <div class="detail-kv"><div class="detail-kv-label">ライセンス</div><div class="detail-kv-val">${escapeHtml(item.license)}</div></div>
        `;
        desc = `<p style="font-size:0.9rem;color:var(--text-secondary);">${escapeHtml(item.highlight)}</p>`;
      } else {
        kv = `
          <div class="detail-kv"><div class="detail-kv-label">MS COCO AP50:95</div><div class="detail-kv-val mono">${item.map.toFixed(1)} AP</div></div>
          <div class="detail-kv"><div class="detail-kv-label">T4 TensorRT FP16 遅延</div><div class="detail-kv-val mono">${item.latencyMs.toFixed(2)} ms</div></div>
          <div class="detail-kv"><div class="detail-kv-label">パラメータ数 / NMS</div><div class="detail-kv-val mono">${item.paramsM}M · ${item.nmsFree ? "NMS-Free" : "要NMS"}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">ライセンス</div><div class="detail-kv-val">${escapeHtml(item.license)}</div></div>
        `;
        desc = `<p style="font-size:0.9rem;color:var(--text-secondary);">${escapeHtml(item.note)}</p>`;
      }
      openDetailModal(item.model, `${item.org} · ${item.family || item.paradigm}`, `<div class="detail-kv-grid">${kv}</div>${desc}`);
    }

    function renderFamilyChips() {
      let opts = [];
      if (activeTab === "classification") {
        opts = [
          { id: "all", label: "すべて" },
          { id: "ViT", label: "ViT 系" },
          { id: "CNN", label: "CNN 系" },
          { id: "Hybrid", label: "Hybrid" },
          { id: "Edge", label: "エッジ軽量" }
        ];
      } else if (activeTab === "ssl") {
        opts = [
          { id: "all", label: "すべて" },
          { id: "自己教師あり", label: "自己教師あり (DINO)" },
          { id: "ゼロショット", label: "ゼロショット (SigLIP 2 / CLIP)" }
        ];
      } else {
        opts = [
          { id: "all", label: "すべて" },
          { id: "Transformer", label: "RF-DETR (Transformer)" },
          { id: "CNN", label: "YOLO26 / YOLO11 (CNN)" },
          { id: "Hybrid", label: "YOLOv12 (Attention)" }
        ];
      }
      familyWrap.innerHTML = opts
        .map((o) => `<button type="button" class="chip-btn ${o.id === activeFamily ? "is-active" : ""}" data-fam="${o.id}">${escapeHtml(o.label)}</button>`)
        .join("");
      $$(".chip-btn", familyWrap).forEach((b) =>
        b.addEventListener("click", () => {
          activeFamily = b.dataset.fam;
          renderFamilyChips();
          renderVision();
        })
      );
    }

    function getFilteredData() {
      const q = query.trim().toLowerCase();
      let list =
        activeTab === "classification"
          ? [...VISION.classification]
          : activeTab === "ssl"
          ? [...VISION.sslZeroShot]
          : [...VISION.detection];

      list = list.filter((d) => {
        if (activeFamily !== "all") {
          const target = d.family || d.paradigm || "";
          if (!target.includes(activeFamily)) return false;
        }
        if (!q) return true;
        return (
          d.model.toLowerCase().includes(q) ||
          d.org.toLowerCase().includes(q) ||
          (d.license || "").toLowerCase().includes(q) ||
          (d.note || d.highlight || "").toLowerCase().includes(q)
        );
      });

      list.sort((a, b) => {
        const scoreA = a.top1 ?? a.score ?? a.map;
        const scoreB = b.top1 ?? b.score ?? b.map;
        if (sortKey === "score_desc") return scoreB - scoreA;
        if (sortKey === "params_asc") return a.paramsM - b.paramsM;
        if (sortKey === "year_desc") return b.year - a.year || scoreB - scoreA;
        if (sortKey === "latency_asc") return (a.latencyMs ?? a.paramsM) - (b.latencyMs ?? b.paramsM);
        return scoreB - scoreA;
      });
      return list;
    }

    function renderVision() {
      const list = getFilteredData();

      if (activeTab === "classification") {
        chartTitleEl.textContent = "ImageNet-1k Top-1 精度 vs パラメータ数（対数軸・パレートフロンティア）";
        chartSubEl.textContent = "左上にあるほど「軽量かつ高精度」な効率モデル。破線がパレート最適境界。点にカーソルを合わせると詳細表示。";
        legendEl.innerHTML = `
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-primary)"></span>ViT 系</span>
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-warm)"></span>CNN 系</span>
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-emerald)"></span>Hybrid (MobileNetV4)</span>
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-amber)"></span>エッジ軽量 (YOLO26-cls等)</span>
        `;
        hitPoints = CHARTS.drawVisionScatter(canvas, list, {
          getX: (d) => d.paramsM,
          getY: (d) => d.top1,
          getColor: (d, pal) => familyColor(d.family, pal),
          xLabel: "パラメータ数 (Millions・対数スケール) ← 軽量",
          yLabel: "ImageNet-1k Top-1 精度 (%) ↑",
          xTicks: [3, 10, 30, 100, 300, 1000],
          xSuffix: "M",
          ySuffix: "%"
        });

        tableHead.innerHTML = `
          <tr>
            <th>#</th>
            <th>モデル名</th>
            <th>系統 / 開発元</th>
            <th>IN-1k Top-1</th>
            <th>Params</th>
            <th>解像度</th>
            <th>年</th>
            <th>ライセンス</th>
          </tr>
        `;
        tableBody.innerHTML = list
          .map(
            (d, idx) => `
            <tr class="is-clickable" data-vid="${d.id}">
              <td><span class="rank-num ${idx < 3 ? "is-top" : ""}">${String(idx + 1).padStart(2, "0")}</span></td>
              <td><strong>${escapeHtml(d.model)}</strong><div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(d.bestFor)}</div></td>
              <td><span class="tag">${escapeHtml(d.family)}</span> <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(d.org)}</span></td>
              <td class="score-bar-cell">
                <div class="score-bar-top"><strong class="mono">${d.top1.toFixed(2)}%</strong></div>
                <div class="score-bar-track"><div class="score-bar-fill" style="width:${Math.max(8, ((d.top1 - 65) / 27) * 100).toFixed(1)}%"></div></div>
              </td>
              <td class="mono">${d.paramsM}M</td>
              <td class="mono">${escapeHtml(d.resolution)}</td>
              <td class="mono">${d.year}</td>
              <td style="font-size:0.78rem;">${escapeHtml(d.license)}</td>
            </tr>
          `
          )
          .join("");
      } else if (activeTab === "ssl") {
        chartTitleEl.textContent = "自己教師あり（凍結線形プローブ）＆ ゼロショット画像識別ベンチマーク";
        chartSubEl.textContent = "ラベル無しの自己教師あり表現（DINOv3/v2）と、テキスト指示のみで分類する VLM（SigLIP 2 / OpenCLIP）を比較。";
        legendEl.innerHTML = `
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-warm)"></span>自己教師あり Linear Probe (DINOv3 / DINOv2)</span>
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-primary)"></span>ゼロショット VLM (SigLIP 2 / OpenCLIP)</span>
        `;
        hitPoints = CHARTS.drawVisionScatter(canvas, list, {
          getX: (d) => d.paramsM,
          getY: (d) => d.score,
          getColor: (d, pal) => familyColor(d.paradigm, pal),
          xLabel: "パラメータ数 (Millions・対数スケール) ← 軽量",
          yLabel: "ImageNet-1k 評価精度 (%) ↑",
          xTicks: [80, 200, 400, 1000, 3000, 7000],
          xSuffix: "M",
          ySuffix: "%"
        });

        tableHead.innerHTML = `
          <tr>
            <th>#</th>
            <th>モデル名</th>
            <th>パラダイム</th>
            <th>精度 (%)</th>
            <th>Params</th>
            <th>年</th>
            <th>ライセンス</th>
          </tr>
        `;
        tableBody.innerHTML = list
          .map(
            (d, idx) => `
            <tr class="is-clickable" data-vid="${d.id}">
              <td><span class="rank-num ${idx < 3 ? "is-top" : ""}">${String(idx + 1).padStart(2, "0")}</span></td>
              <td><strong>${escapeHtml(d.model)}</strong><div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(d.org)} · ${escapeHtml(d.metric)}</div></td>
              <td><span class="tag ${d.paradigm.includes("ゼロ") ? "tag-teal" : "tag-warm"}">${escapeHtml(d.paradigm)}</span></td>
              <td class="score-bar-cell">
                <div class="score-bar-top"><strong class="mono">${d.score.toFixed(1)}%</strong></div>
                <div class="score-bar-track"><div class="score-bar-fill is-emerald" style="width:${Math.max(10, ((d.score - 72) / 18) * 100).toFixed(1)}%"></div></div>
              </td>
              <td class="mono">${d.paramsM >= 1000 ? (d.paramsM / 1000).toFixed(1) + "B" : d.paramsM + "M"}</td>
              <td class="mono">${d.year}</td>
              <td style="font-size:0.78rem;">${escapeHtml(d.license)}</td>
            </tr>
          `
          )
          .join("");
      } else {
        chartTitleEl.textContent = "MS COCO リアルタイム物体検出：AP50:95 vs T4 GPU レイテンシ（ms）";
        chartSubEl.textContent = "NVIDIA T4 TensorRT FP16 (Batch 1) 基準。2026年は RF-DETR（GPU高精度・Apache 2.0）と YOLO26（超軽量エッジ・NMS-Free）の二強。";
        legendEl.innerHTML = `
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-primary)"></span>RF-DETR (Transformer + DINO)</span>
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-warm)"></span>YOLO26 / YOLO11 (CNN)</span>
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent-emerald)"></span>YOLOv12 (Area Attention)</span>
        `;
        hitPoints = CHARTS.drawVisionScatter(canvas, list, {
          getX: (d) => d.latencyMs,
          getY: (d) => d.map,
          getColor: (d, pal) => familyColor(d.family, pal),
          xLabel: "推論レイテンシ T4 FP16 (ms・対数スケール) ← 高速",
          yLabel: "MS COCO AP50:95 ↑",
          xTicks: [1.5, 2, 3, 5, 8, 12, 18],
          xSuffix: "ms",
          ySuffix: ""
        });

        tableHead.innerHTML = `
          <tr>
            <th>#</th>
            <th>モデル名</th>
            <th>アーキテクチャ</th>
            <th>COCO AP</th>
            <th>T4 遅延</th>
            <th>Params</th>
            <th>NMS</th>
            <th>ライセンス</th>
          </tr>
        `;
        tableBody.innerHTML = list
          .map(
            (d, idx) => `
            <tr class="is-clickable" data-vid="${d.id}">
              <td><span class="rank-num ${idx < 3 ? "is-top" : ""}">${String(idx + 1).padStart(2, "0")}</span></td>
              <td><strong>${escapeHtml(d.model)}</strong><div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(d.org)} (${d.year})</div></td>
              <td><span class="tag ${d.family.includes("Transformer") ? "tag-teal" : d.family.includes("CNN") ? "tag-warm" : "tag-emerald"}">${escapeHtml(d.family)}</span></td>
              <td class="score-bar-cell">
                <div class="score-bar-top"><strong class="mono">${d.map.toFixed(1)}</strong></div>
                <div class="score-bar-track"><div class="score-bar-fill is-warm" style="width:${Math.max(10, ((d.map - 36) / 26) * 100).toFixed(1)}%"></div></div>
              </td>
              <td class="mono">${d.latencyMs.toFixed(2)} ms</td>
              <td class="mono">${d.paramsM}M</td>
              <td>${d.nmsFree ? '<span class="tag tag-emerald">NMS-Free</span>' : '<span class="tag">要NMS</span>'}</td>
              <td style="font-size:0.78rem;">${escapeHtml(d.license)}</td>
            </tr>
          `
          )
          .join("");
      }

      $$("tr.is-clickable", tableBody).forEach((row) => {
        row.addEventListener("click", () => {
          const item = list.find((x) => x.id === row.dataset.vid);
          if (item) openVisionDetail(item, activeTab);
        });
      });
    }

    // Tooltip interaction on Vision canvas
    if (canvas && tooltip) {
      canvas.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        let hit = null;
        let minDist = Infinity;
        for (const p of hitPoints) {
          const d = Math.hypot(p.x - mx, p.y - my);
          if (d <= p.r && d < minDist) {
            minDist = d;
            hit = p;
          }
        }
        if (!hit) {
          tooltip.classList.remove("is-visible");
          canvas.style.cursor = "default";
          return;
        }
        canvas.style.cursor = "pointer";
        const it = hit.item;
        const metricLine =
          activeTab === "classification"
            ? `Top-1: <strong>${it.top1.toFixed(2)}%</strong> · Params: <strong>${it.paramsM}M</strong>`
            : activeTab === "ssl"
            ? `${escapeHtml(it.metric)}: <strong>${it.score.toFixed(1)}%</strong>`
            : `COCO AP: <strong>${it.map.toFixed(1)}</strong> · 遅延: <strong>${it.latencyMs}ms</strong>`;
        tooltip.innerHTML = `
          <div style="font-weight:800;margin-bottom:2px;">${escapeHtml(it.model)}</div>
          <div style="color:var(--text-muted);font-size:0.74rem;margin-bottom:4px;">${escapeHtml(it.org)} · ${escapeHtml(it.license)}</div>
          <div class="mono" style="font-size:0.76rem;">${metricLine}</div>
        `;
        const left = Math.min(rect.width - 230, Math.max(10, hit.x + 12));
        const top = Math.max(10, hit.y - 64);
        tooltip.style.left = left + "px";
        tooltip.style.top = top + "px";
        tooltip.classList.add("is-visible");
      });

      canvas.addEventListener("mouseleave", () => tooltip.classList.remove("is-visible"));
      canvas.addEventListener("click", (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const hit = hitPoints.find((p) => Math.hypot(p.x - mx, p.y - my) <= p.r);
        if (hit) openVisionDetail(hit.item, activeTab);
      });
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.vtab;
        activeFamily = "all";
        tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderFamilyChips();
        renderVision();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        query = e.target.value;
        renderVision();
      });
    }
    if (sortSel) {
      sortSel.addEventListener("change", (e) => {
        sortKey = e.target.value;
        renderVision();
      });
    }

    renderFamilyChips();
    renderVision();
    registerRedraw(renderVision);

    return { openVisionDetail };
  }

  /* ------------------------------------------------------------------------
     Section 03: AI Providers History & Interactive Timeline
     ------------------------------------------------------------------------ */
  function initHistorySection() {
    const providerGrid = $("#provider-summary-grid");
    const filterWrap = $("#timeline-provider-chips");
    const timelineList = $("#provider-timeline-list");
    const countLabel = $("#timeline-count-label");

    let selectedProvider = "all";

    function renderProviders() {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      providerGrid.innerHTML = LLM.providers
        .map((p) => {
          const col = isDark ? p.colorDark : p.colorLight;
          return `
            <article class="provider-card ${selectedProvider === p.id ? "is-selected" : ""}" data-pid="${p.id}" tabindex="0" role="button">
              <div class="provider-card-head">
                <span class="provider-name"><span class="provider-swatch" style="background:${col}"></span>${escapeHtml(p.name)}</span>
                <span class="provider-founded">${escapeHtml(p.founded)}</span>
              </div>
              <div class="provider-flagship">${escapeHtml(p.flagship)}</div>
              <p class="provider-desc">${escapeHtml(p.summary)}</p>
            </article>
          `;
        })
        .join("");

      $$(".provider-card", providerGrid).forEach((card) => {
        const toggle = () => {
          selectedProvider = selectedProvider === card.dataset.pid ? "all" : card.dataset.pid;
          renderProviders();
          renderFilterChips();
          renderTimeline();
        };
        card.addEventListener("click", toggle);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        });
      });
    }

    function renderFilterChips() {
      const chips = [{ id: "all", name: "全プロバイダー" }, ...LLM.providers];
      filterWrap.innerHTML = chips
        .map((p) => `<button type="button" class="chip-btn ${selectedProvider === p.id ? "is-active" : ""}" data-pid="${p.id}">${escapeHtml(p.name)}</button>`)
        .join("");
      $$(".chip-btn", filterWrap).forEach((b) =>
        b.addEventListener("click", () => {
          selectedProvider = b.dataset.pid;
          renderProviders();
          renderFilterChips();
          renderTimeline();
        })
      );
    }

    function renderTimeline() {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const items = LLM.timeline.filter((ev) => selectedProvider === "all" || ev.provider === selectedProvider);
      if (countLabel) countLabel.textContent = `${items.length} 件のマイルストーン（2017年 → 2026年12月）`;

      timelineList.innerHTML = items
        .map((ev) => {
          const prov = LLM.providers.find((p) => p.id === ev.provider);
          const col = getProviderColor(ev.provider, isDark);
          return `
            <li class="timeline-item">
              <span class="timeline-dot" style="background:${col}"></span>
              <div class="timeline-date">${escapeHtml(ev.date)}</div>
              <div>
                <div class="timeline-body-head">
                  <span class="tag" style="background:${col}1f;color:${col};">${escapeHtml(prov ? prov.name : ev.provider)}</span>
                  <h4 class="timeline-title">${escapeHtml(ev.title)}</h4>
                </div>
                <p class="timeline-text">${escapeHtml(ev.desc)}</p>
              </div>
            </li>
          `;
        })
        .join("");
    }

    renderProviders();
    renderFilterChips();
    renderTimeline();
    registerRedraw(() => {
      renderProviders();
      renderTimeline();
    });
  }

  /* ------------------------------------------------------------------------
     Section 04: LLM Arena — Radar Compare, Pareto, Table & Cost Simulator
     ------------------------------------------------------------------------ */
  function initLlmArena() {
    const sel1 = $("#compare-select-1");
    const sel2 = $("#compare-select-2");
    const sel3 = $("#compare-select-3");
    const radarCanvas = $("#llm-radar-canvas");
    const compareStats = $("#compare-stats-grid");

    const paretoCanvas = $("#llm-pareto-canvas");
    const paretoTooltip = $("#llm-pareto-tooltip");
    const weightChips = $("#llm-weight-chips");
    const searchInput = $("#llm-search-input");
    const sortSel = $("#llm-sort-select");
    const tableBody = $("#llm-table-body");

    const slotColors = ["#0f5c6e", "#c2410c", "#157347"];
    const slotColorsDark = ["#38bdf8", "#fb923c", "#34d399"];

    // Populate radar selectors
    const optionsHtml = LLM.models
      .map((m) => `<option value="${m.id}">${escapeHtml(m.name)} (${escapeHtml(m.providerName)})</option>`)
      .join("");
    [sel1, sel2, sel3].forEach((sel) => {
      if (sel) sel.innerHTML = optionsHtml;
    });
    if (sel1) sel1.value = "claude-fable-5-2";
    if (sel2) sel2.value = "gemini-4-neon";
    if (sel3) sel3.value = "gpt-6-2-astra";

    function renderRadar() {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const cols = isDark ? slotColorsDark : slotColors;
      const picked = [sel1, sel2, sel3].map((s) => LLM.models.find((m) => m.id === s.value));
      CHARTS.drawLlmRadar(radarCanvas, picked, cols);

      compareStats.innerHTML = picked
        .map((m, idx) => {
          if (!m) return "";
          return `
            <div class="compare-stat-card" style="border-top:3px solid ${cols[idx]};">
              <div class="compare-stat-name">${escapeHtml(m.name)}</div>
              <div class="compare-stat-line"><span>総合スコア</span><strong class="mono">${m.score.toFixed(1)}</strong></div>
              <div class="compare-stat-line"><span>Arena Elo</span><strong class="mono">${m.elo || "—"}</strong></div>
              <div class="compare-stat-line"><span>入力 / 出力</span><strong class="mono">$${m.priceIn} / $${m.priceOut}</strong></div>
              <div class="compare-stat-line"><span>コンテキスト</span><strong class="mono">${escapeHtml(m.contextLabel)}</strong></div>
            </div>
          `;
        })
        .join("");
    }

    [sel1, sel2, sel3].forEach((s) => s && s.addEventListener("change", renderRadar));

    // Leaderboard + Pareto Chart
    let weightFilter = "all";
    let query = "";
    let sortKey = "score_desc";
    let paretoHits = [];

    function openLlmDetail(m) {
      const html = `
        <p style="font-size:0.92rem;color:var(--text-secondary);margin-bottom:12px;">${escapeHtml(m.note)}</p>
        <div class="detail-kv-grid">
          <div class="detail-kv"><div class="detail-kv-label">BenchAlign 総合スコア</div><div class="detail-kv-val mono">${m.score.toFixed(1)}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">Arena Elo</div><div class="detail-kv-val mono">${m.elo || "未計測"}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">API 単価 (入力 / 出力 per 1M)</div><div class="detail-kv-val mono">$${m.priceIn.toFixed(2)} / $${m.priceOut.toFixed(2)}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">コンテキスト / 公開形式</div><div class="detail-kv-val">${escapeHtml(m.contextLabel)} · ${m.openWeight ? "Open Weight (Self-host可)" : "Proprietary API"}</div></div>
        </div>
        <h4 style="font-size:0.9rem;margin:12px 0 8px;">6領域別スコア（BenchLM 2026年12月）</h4>
        <div class="detail-kv-grid">
          <div class="detail-kv"><div class="detail-kv-label">Agentic / Coding</div><div class="detail-kv-val mono">${m.scores.ag} / ${m.scores.co}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">Reasoning / Math</div><div class="detail-kv-val mono">${m.scores.re} / ${m.scores.ma}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">Multimodal / Knowledge</div><div class="detail-kv-val mono">${m.scores.mm} / ${m.scores.kn}</div></div>
          <div class="detail-kv"><div class="detail-kv-label">リリース日 / 生成速度</div><div class="detail-kv-val mono">${escapeHtml(m.released)} · ${m.tokPerSec ? m.tokPerSec + " tok/s" : "—"}</div></div>
        </div>
      `;
      openDetailModal(m.name, `${m.providerName} · ${m.openWeight ? "Open Weight" : "Closed API"}`, html);
    }

    function renderLeaderboard() {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const q = query.trim().toLowerCase();
      let list = LLM.models.filter((m) => {
        if (weightFilter === "open" && !m.openWeight) return false;
        if (weightFilter === "closed" && m.openWeight) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.providerName.toLowerCase().includes(q) ||
          m.note.toLowerCase().includes(q)
        );
      });

      list.sort((a, b) => {
        if (sortKey === "score_desc") return b.score - a.score;
        if (sortKey === "coding_desc") return b.scores.co - a.scores.co;
        if (sortKey === "reasoning_desc") return b.scores.re - a.scores.re;
        if (sortKey === "elo_desc") return (b.elo || 0) - (a.elo || 0);
        if (sortKey === "price_asc") return (a.priceIn * 3 + a.priceOut) - (b.priceIn * 3 + b.priceOut);
        return b.score - a.score;
      });

      paretoHits = CHARTS.drawLlmPareto(paretoCanvas, list, getProviderColor);

      tableBody.innerHTML = list
        .map((m, idx) => {
          const col = getProviderColor(m.provider, isDark);
          return `
            <tr class="is-clickable" data-mid="${m.id}">
              <td><span class="rank-num ${idx < 3 ? "is-top" : ""}">${String(idx + 1).padStart(2, "0")}</span></td>
              <td>
                <strong>${escapeHtml(m.name)}</strong>
                <div style="font-size:0.75rem;color:var(--text-muted);display:flex;align-items:center;gap:6px;margin-top:2px;">
                  <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${col};"></span>
                  ${escapeHtml(m.providerName)} · ${escapeHtml(m.released)}
                </div>
              </td>
              <td class="score-bar-cell">
                <div class="score-bar-top"><strong class="mono">${m.score.toFixed(1)}</strong></div>
                <div class="score-bar-track"><div class="score-bar-fill" style="width:${Math.max(12, ((m.score - 60) / 36) * 100).toFixed(1)}%;background:${col};"></div></div>
              </td>
              <td class="mono">${m.scores.co}</td>
              <td class="mono">${m.scores.re}</td>
              <td class="mono">${m.scores.ag}</td>
              <td class="mono">${m.elo || "—"}</td>
              <td class="mono">$${m.priceIn.toFixed(2)} / $${m.priceOut.toFixed(2)}</td>
              <td class="mono">${escapeHtml(m.contextLabel)}</td>
              <td>${m.openWeight ? '<span class="tag tag-emerald">Open Weight</span>' : '<span class="tag">API商用</span>'}</td>
            </tr>
          `;
        })
        .join("");

      $$("tr.is-clickable", tableBody).forEach((row) => {
        row.addEventListener("click", () => {
          const item = LLM.models.find((x) => x.id === row.dataset.mid);
          if (item) openLlmDetail(item);
        });
      });
    }

    if (paretoCanvas && paretoTooltip) {
      paretoCanvas.addEventListener("mousemove", (e) => {
        const rect = paretoCanvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        let hit = null;
        let bestD = Infinity;
        for (const p of paretoHits) {
          const d = Math.hypot(p.x - mx, p.y - my);
          if (d <= p.r && d < bestD) {
            bestD = d;
            hit = p;
          }
        }
        if (!hit) {
          paretoTooltip.classList.remove("is-visible");
          paretoCanvas.style.cursor = "default";
          return;
        }
        paretoCanvas.style.cursor = "pointer";
        const m = hit.item;
        paretoTooltip.innerHTML = `
          <div style="font-weight:800;">${escapeHtml(m.name)}</div>
          <div style="font-size:0.74rem;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(m.providerName)} · ${m.openWeight ? "Open Weight" : "Closed"}</div>
          <div class="mono" style="font-size:0.76rem;">Score: <strong>${m.score.toFixed(1)}</strong> · Coding: <strong>${m.scores.co}</strong></div>
          <div class="mono" style="font-size:0.76rem;">単価: <strong>$${m.priceIn} / $${m.priceOut}</strong></div>
        `;
        paretoTooltip.style.left = Math.min(rect.width - 220, Math.max(10, hit.x + 12)) + "px";
        paretoTooltip.style.top = Math.max(10, hit.y - 72) + "px";
        paretoTooltip.classList.add("is-visible");
      });
      paretoCanvas.addEventListener("mouseleave", () => paretoTooltip.classList.remove("is-visible"));
      paretoCanvas.addEventListener("click", (e) => {
        const rect = paretoCanvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const hit = paretoHits.find((p) => Math.hypot(p.x - mx, p.y - my) <= p.r);
        if (hit) openLlmDetail(hit.item);
      });
    }

    if (weightChips) {
      $$(".chip-btn", weightChips).forEach((btn) => {
        btn.addEventListener("click", () => {
          weightFilter = btn.dataset.wf;
          $$(".chip-btn", weightChips).forEach((b) => b.classList.toggle("is-active", b === btn));
          renderLeaderboard();
        });
      });
    }
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        query = e.target.value;
        renderLeaderboard();
      });
    }
    if (sortSel) {
      sortSel.addEventListener("change", (e) => {
        sortKey = e.target.value;
        renderLeaderboard();
      });
    }

    // Monthly API Cost Simulator
    const inSlider = $("#cost-input-slider");
    const outSlider = $("#cost-output-slider");
    const inVal = $("#cost-input-val");
    const outVal = $("#cost-output-val");
    const costList = $("#cost-bar-list");

    const costModels = [
      "claude-fable-5-2",
      "gpt-6-2-astra",
      "gemini-4-carbon",
      "claude-opus-5-5",
      "gemini-4-neon",
      "gpt-6-2-sol",
      "claude-sonnet-5-5",
      "gemini-4-hydrogen",
      "gpt-6-1-terra",
      "qwen4-max",
      "mistral-large-4",
      "deepseek-v4-1-flash"
    ].map((id) => LLM.models.find((m) => m.id === id)).filter(Boolean);

    function renderCostSim() {
      const inM = parseFloat(inSlider.value);
      const outM = parseFloat(outSlider.value);
      inVal.textContent = `${inM}M tokens`;
      outVal.textContent = `${outM}M tokens`;

      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const rows = costModels
        .map((m) => ({
          m,
          cost: inM * m.priceIn + outM * m.priceOut
        }))
        .sort((a, b) => b.cost - a.cost);
      const maxCost = Math.max(1, rows[0].cost);

      costList.innerHTML = rows
        .map(({ m, cost }) => {
          const col = getProviderColor(m.provider, isDark);
          const pct = Math.max(2, (cost / maxCost) * 100);
          return `
            <div class="cost-bar-item">
              <span class="cost-bar-name" title="${escapeHtml(m.name)}">${escapeHtml(m.name)}</span>
              <div class="cost-bar-track"><div class="cost-bar-fill" style="width:${pct.toFixed(1)}%;background:${col};"></div></div>
              <span class="cost-bar-price">$${cost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          `;
        })
        .join("");
    }

    if (inSlider && outSlider) {
      inSlider.addEventListener("input", renderCostSim);
      outSlider.addEventListener("input", renderCostSim);
      renderCostSim();
    }

    renderRadar();
    renderLeaderboard();
    registerRedraw(() => {
      renderRadar();
      renderLeaderboard();
      if (inSlider) renderCostSim();
    });

    return { openLlmDetail };
  }

  /* ------------------------------------------------------------------------
     Global Quick Search Modal ("/" shortcut)
     ------------------------------------------------------------------------ */
  function initGlobalSearch(handlers) {
    const openBtn = $("#open-search-btn");
    const backdrop = $("#search-modal-backdrop");
    const closeBtn = $("#search-modal-close");
    const input = $("#global-search-input");
    const resultsEl = $("#global-search-results");
    if (!backdrop || !input) return;

    const index = [
      ...ML.methods.map((m) => ({
        type: "機械学習手法",
        title: m.name,
        sub: `${m.en} · ${m.categoryLabel}`,
        keywords: `${m.name} ${m.en} ${m.shortDesc} ${m.typicalUse}`.toLowerCase(),
        action: () => handlers.openMethodDetail(m)
      })),
      ...VISION.classification.map((v) => ({
        type: "画像分類 OSS",
        title: v.model,
        sub: `${v.org} · IN-1k Top-1 ${v.top1}% · ${v.paramsM}M`,
        keywords: `${v.model} ${v.org} ${v.family} ${v.note} imagenet`.toLowerCase(),
        action: () => handlers.openVisionDetail(v, "classification")
      })),
      ...VISION.sslZeroShot.map((v) => ({
        type: "SSL / ゼロショット",
        title: v.model,
        sub: `${v.org} · ${v.metric} ${v.score}%`,
        keywords: `${v.model} ${v.org} ${v.paradigm} ${v.highlight}`.toLowerCase(),
        action: () => handlers.openVisionDetail(v, "ssl")
      })),
      ...VISION.detection.map((v) => ({
        type: "物体検出 OSS",
        title: v.model,
        sub: `${v.org} · COCO ${v.map} AP · ${v.latencyMs}ms`,
        keywords: `${v.model} ${v.org} ${v.family} ${v.note} coco yolo rf-detr`.toLowerCase(),
        action: () => handlers.openVisionDetail(v, "detection")
      })),
      ...LLM.models.map((m) => ({
        type: "LLM モデル",
        title: m.name,
        sub: `${m.providerName} · Score ${m.score} · $${m.priceIn}/$${m.priceOut}`,
        keywords: `${m.name} ${m.providerName} ${m.note} ${m.openWeight ? "open oss" : "api"}`.toLowerCase(),
        action: () => handlers.openLlmDetail(m)
      }))
    ];

    function renderResults(q) {
      const term = q.trim().toLowerCase();
      const matched = term ? index.filter((item) => item.keywords.includes(term)).slice(0, 14) : index.slice(0, 10);
      if (!matched.length) {
        resultsEl.innerHTML = `<p style="font-size:0.86rem;color:var(--text-muted);text-align:center;padding:18px 0;">該当する項目がありません。</p>`;
        return;
      }
      resultsEl.innerHTML = matched
        .map(
          (item, i) => `
          <button type="button" class="search-result-item" data-idx="${i}">
            <div>
              <div style="font-weight:800;font-size:0.9rem;">${escapeHtml(item.title)}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(item.sub)}</div>
            </div>
            <span class="tag tag-teal">${escapeHtml(item.type)}</span>
          </button>
        `
        )
        .join("");

      $$(".search-result-item", resultsEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = matched[parseInt(btn.dataset.idx, 10)];
          backdrop.hidden = true;
          if (item) item.action();
        });
      });
    }

    function openSearch() {
      backdrop.hidden = false;
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 20);
    }

    if (openBtn) openBtn.addEventListener("click", openSearch);
    if (closeBtn) closeBtn.addEventListener("click", () => (backdrop.hidden = true));
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
    input.addEventListener("input", () => renderResults(input.value));

    document.addEventListener("keydown", (e) => {
      if (
        e.key === "/" &&
        backdrop.hidden &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape") {
        backdrop.hidden = true;
        const dm = $("#detail-modal-backdrop");
        if (dm) dm.hidden = true;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initModals();
    initNavigation();
    const mlHandlers = initMlSection();
    const visionHandlers = initVisionSection();
    initHistorySection();
    const llmHandlers = initLlmArena();
    initTheme();
    initGlobalSearch({
      openMethodDetail: mlHandlers.openMethodDetail,
      openVisionDetail: visionHandlers.openVisionDetail,
      openLlmDetail: llmHandlers.openLlmDetail
    });
  });
})();
