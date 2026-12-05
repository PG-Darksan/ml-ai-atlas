/* ==========================================================================
   ML & AI Atlas — HiDPI Canvas Charts & Interactive Simulators
   ========================================================================== */

window.ATLAS_CHARTS = (function () {
  "use strict";

  function getPalette() {
    const cs = getComputedStyle(document.documentElement);
    const get = (v, fb) => (cs.getPropertyValue(v) || "").trim() || fb;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark,
      bg: get("--bg-inset", isDark ? "#13171c" : "#f0ede5"),
      surface: get("--bg-surface", isDark ? "#181c22" : "#ffffff"),
      grid: isDark ? "rgba(255,255,255,0.08)" : "rgba(20,23,28,0.08)",
      axis: isDark ? "rgba(255,255,255,0.22)" : "rgba(20,23,28,0.24)",
      text: get("--text-primary", isDark ? "#eef1f5" : "#14171c"),
      muted: get("--text-muted", isDark ? "#848f9e" : "#687280"),
      teal: get("--accent-primary", isDark ? "#38bdf8" : "#0f5c6e"),
      warm: get("--accent-warm", isDark ? "#fb923c" : "#c2410c"),
      emerald: get("--accent-emerald", isDark ? "#34d399" : "#157347"),
      amber: get("--accent-amber", isDark ? "#fbbf24" : "#b45309"),
      fontSans: '"Noto Sans JP", sans-serif',
      fontMono: '"JetBrains Mono", monospace'
    };
  }

  function prepCanvas(canvas, cssHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width));
    const h = cssHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  /* ------------------------------------------------------------------------
     1. ML Decision Boundary Canvas
     ------------------------------------------------------------------------ */
  function drawDecisionBoundary(canvas, points, predictProb) {
    const pal = getPalette();
    const { ctx, w, h } = prepCanvas(canvas, 290);

    // Soft probability grid
    const cols = 64;
    const rows = 44;
    const cw = w / cols;
    const ch = h / rows;

    for (let r = 0; r < rows; r++) {
      const y = 1 - ((r + 0.5) / rows) * 2; // [-1, 1]
      for (let c = 0; c < cols; c++) {
        const x = ((c + 0.5) / cols) * 2 - 1; // [-1, 1]
        const p = predictProb(x, y); // [0, 1]
        if (p >= 0.5) {
          const alpha = pal.isDark ? 0.08 + (p - 0.5) * 0.44 : 0.08 + (p - 0.5) * 0.36;
          ctx.fillStyle = pal.isDark
            ? `rgba(56, 189, 248, ${alpha.toFixed(3)})`
            : `rgba(15, 92, 110, ${alpha.toFixed(3)})`;
        } else {
          const alpha = pal.isDark ? 0.08 + (0.5 - p) * 0.44 : 0.08 + (0.5 - p) * 0.36;
          ctx.fillStyle = pal.isDark
            ? `rgba(251, 146, 60, ${alpha.toFixed(3)})`
            : `rgba(194, 65, 12, ${alpha.toFixed(3)})`;
        }
        ctx.fillRect(c * cw, r * ch, cw + 0.6, ch + 0.6);
      }
    }

    // Center axes
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();

    // Data points
    for (const pt of points) {
      const px = ((pt.x + 1) / 2) * w;
      const py = ((1 - pt.y) / 2) * h;
      const pred = predictProb(pt.x, pt.y) >= 0.5 ? 1 : 0;
      const correct = pred === pt.label;

      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = pt.label === 1 ? pal.teal : pal.warm;
      ctx.fill();
      ctx.lineWidth = correct ? 1.5 : 2.2;
      ctx.strokeStyle = correct ? pal.surface : "#ef4444";
      ctx.stroke();
    }
  }

  /* ------------------------------------------------------------------------
     2. Bias-Variance / Polynomial Regression Canvas
     ------------------------------------------------------------------------ */
  function drawOverfitCurve(canvas, trainPts, testPts, predictY, trueY) {
    const pal = getPalette();
    const { ctx, w, h } = prepCanvas(canvas, 290);
    const pad = { top: 20, right: 18, bottom: 30, left: 36 };
    const pw = w - pad.left - pad.right;
    const ph = h - pad.top - pad.bottom;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const sx = (x) => pad.left + ((x + 1) / 2) * pw;
    const sy = (y) => pad.top + ((1.6 - y) / 3.2) * ph;

    // Gridlines
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const yv of [-1, 0, 1]) {
      const py = sy(yv);
      ctx.beginPath();
      ctx.moveTo(pad.left, py);
      ctx.lineTo(w - pad.right, py);
      ctx.stroke();
      ctx.fillStyle = pal.muted;
      ctx.font = `11px ${pal.fontMono}`;
      ctx.textAlign = "right";
      ctx.fillText(yv.toFixed(0), pad.left - 6, py + 4);
    }

    // True underlying function (dashed)
    ctx.save();
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const x = -1 + (i / 140) * 2;
      const py = sy(trueY(x));
      if (i === 0) ctx.moveTo(sx(x), py);
      else ctx.lineTo(sx(x), py);
    }
    ctx.stroke();
    ctx.restore();

    // Fitted polynomial curve
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad.left, pad.top, pw, ph);
    ctx.clip();
    ctx.strokeStyle = pal.teal;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const x = -1 + (i / 160) * 2;
      const y = Math.max(-2.5, Math.min(2.5, predictY(x)));
      const py = sy(y);
      if (i === 0) ctx.moveTo(sx(x), py);
      else ctx.lineTo(sx(x), py);
    }
    ctx.stroke();
    ctx.restore();

    // Test points (hollow rings)
    for (const pt of testPts) {
      ctx.beginPath();
      ctx.arc(sx(pt.x), sy(pt.y), 4.2, 0, Math.PI * 2);
      ctx.fillStyle = pal.surface;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = pal.warm;
      ctx.stroke();
    }

    // Train points (solid)
    for (const pt of trainPts) {
      ctx.beginPath();
      ctx.arc(sx(pt.x), sy(pt.y), 4.8, 0, Math.PI * 2);
      ctx.fillStyle = pal.teal;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = pal.surface;
      ctx.stroke();
    }

    // Legend top-right
    ctx.font = `11px ${pal.fontSans}`;
    ctx.textAlign = "left";
    const lx = pad.left + 8;
    ctx.fillStyle = pal.emerald;
    ctx.fillText("━━ 真の関数", lx, pad.top + 14);
    ctx.fillStyle = pal.teal;
    ctx.fillText("● 訓練データ / 予測曲線", lx + 82, pad.top + 14);
    ctx.fillStyle = pal.warm;
    ctx.fillText("○ 未知テスト", lx + 224, pad.top + 14);
  }

  /* ------------------------------------------------------------------------
     3. Vision Benchmark Pareto Scatter Plot (Log-X vs Accuracy)
     Returns hit points array [{x, y, r, item}]
     ------------------------------------------------------------------------ */
  function drawVisionScatter(canvas, items, opts) {
    const pal = getPalette();
    const { ctx, w, h } = prepCanvas(canvas, 340);
    const pad = { top: 24, right: 28, bottom: 44, left: 56 };
    const pw = w - pad.left - pad.right;
    const ph = h - pad.top - pad.bottom;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    if (!items.length) return [];

    const xVals = items.map((d) => opts.getX(d));
    const yVals = items.map((d) => opts.getY(d));
    const minX = Math.max(0.5, Math.min(...xVals) * 0.72);
    const maxX = Math.max(...xVals) * 1.28;
    const minY = Math.floor((Math.min(...yVals) - 2) / 2) * 2;
    const maxY = Math.ceil((Math.max(...yVals) + 1.5) / 2) * 2;

    const logMin = Math.log10(minX);
    const logMax = Math.log10(maxX);
    const sx = (v) => pad.left + ((Math.log10(Math.max(v, minX)) - logMin) / (logMax - logMin)) * pw;
    const sy = (v) => pad.top + ((maxY - v) / (maxY - minY)) * ph;

    // Horizontal grid & Y labels
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.font = `11px ${pal.fontMono}`;
    const yStep = maxY - minY > 18 ? 5 : 2;
    for (let yv = Math.ceil(minY / yStep) * yStep; yv <= maxY; yv += yStep) {
      const py = sy(yv);
      ctx.beginPath();
      ctx.moveTo(pad.left, py);
      ctx.lineTo(w - pad.right, py);
      ctx.stroke();
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "right";
      ctx.fillText(yv + (opts.ySuffix || ""), pad.left - 8, py + 4);
    }

    // Vertical log grid
    const ticks = opts.xTicks || [2, 5, 10, 30, 100, 300, 1000];
    for (const tv of ticks) {
      if (tv < minX || tv > maxX) continue;
      const px = sx(tv);
      ctx.beginPath();
      ctx.moveTo(px, pad.top);
      ctx.lineTo(px, h - pad.bottom);
      ctx.stroke();
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "center";
      ctx.fillText(tv + (opts.xSuffix || ""), px, h - pad.bottom + 18);
    }

    // Axis titles
    ctx.fillStyle = pal.muted;
    ctx.font = `11.5px ${pal.fontSans}`;
    ctx.textAlign = "center";
    ctx.fillText(opts.xLabel, pad.left + pw / 2, h - 8);
    ctx.save();
    ctx.translate(15, pad.top + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(opts.yLabel, 0, 0);
    ctx.restore();

    // Compute Pareto Frontier (lower X is better, higher Y is better)
    const sorted = [...items].sort((a, b) => opts.getX(a) - opts.getX(b));
    const pareto = [];
    let bestY = -Infinity;
    for (const d of sorted) {
      const yv = opts.getY(d);
      if (yv > bestY) {
        pareto.push(d);
        bestY = yv;
      }
    }

    if (pareto.length >= 2) {
      ctx.save();
      ctx.strokeStyle = pal.teal;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      pareto.forEach((d, idx) => {
        const px = sx(opts.getX(d));
        const py = sy(opts.getY(d));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Draw points & collision-avoiding labels
    const hits = [];
    const placedLabels = [];
    const paretoSet = new Set(pareto.map((d) => d.id));

    for (const d of items) {
      const px = sx(opts.getX(d));
      const py = sy(opts.getY(d));
      const color = opts.getColor(d, pal);
      const isPareto = paretoSet.has(d.id);
      const r = isPareto ? 7 : 5.5;

      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = isPareto ? 2 : 1.2;
      ctx.strokeStyle = pal.surface;
      ctx.stroke();

      hits.push({ x: px, y: py, r: r + 6, item: d });

      // Label Pareto models and selected standouts without overlapping
      if (isPareto || items.length <= 14) {
        const rawLabel = opts.getLabel ? opts.getLabel(d) : (d.model || d.name || "");
        const label = String(rawLabel)
          .replace(" (Original)", "")
          .replace(" (timm A3 現代レシピ)", " A3")
          .replace(" (1.05T MoE)", "");
        const labelW = label.length * 6.4;
        // Prefer placing label slightly above-left if near right edge or near Pareto slope
        const nearRight = px + 10 + labelW > w - 12;
        const candidates = nearRight
          ? [
              { lx: px - 10 - labelW, ly: py - 8, align: "left" },
              { lx: px - 10 - labelW, ly: py + 15, align: "left" }
            ]
          : [
              { lx: px + 10, ly: py - 9, align: "left" },
              { lx: px + 10, ly: py + 15, align: "left" },
              { lx: px - 10 - labelW, ly: py - 8, align: "left" }
            ];

        for (const cand of candidates) {
          const box = {
            x1: cand.lx - 2,
            y1: cand.ly - 11,
            x2: cand.lx + labelW + 2,
            y2: cand.ly + 4
          };
          if (box.x1 < pad.left + 2 || box.x2 > w - 6 || box.y1 < pad.top || box.y2 > h - pad.bottom) {
            continue;
          }
          const overlaps = placedLabels.some(
            (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
          );
          if (!overlaps) {
            ctx.font = `600 10.5px ${pal.fontSans}`;
            ctx.textAlign = cand.align;
            ctx.lineJoin = "round";
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = pal.bg;
            ctx.strokeText(label, cand.lx, cand.ly);
            ctx.fillStyle = pal.text;
            ctx.fillText(label, cand.lx, cand.ly);
            placedLabels.push(box);
            break;
          }
        }
      }
    }

    return hits;
  }

  /* ------------------------------------------------------------------------
     4. LLM Head-to-Head 6-Axis Radar Chart
     ------------------------------------------------------------------------ */
  function drawLlmRadar(canvas, models, slotColors) {
    const pal = getPalette();
    const { ctx, w, h } = prepCanvas(canvas, 330);

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const axes = [
      { key: "ag", label: "Agentic" },
      { key: "co", label: "Coding" },
      { key: "re", label: "Reasoning" },
      { key: "mm", label: "Multimodal" },
      { key: "kn", label: "Knowledge" },
      { key: "ma", label: "Math" }
    ];

    const cx = w / 2;
    const cy = h / 2 + 4;
    const maxR = Math.min(w, h) * 0.36;
    const minScore = 55;
    const maxScore = 100;

    // Web rings
    for (const ring of [65, 75, 85, 95]) {
      const frac = (ring - minScore) / (maxScore - minScore);
      const r = maxR * frac;
      ctx.beginPath();
      axes.forEach((_, i) => {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = pal.muted;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = "center";
      ctx.fillText(String(ring), cx + 10, cy - r + 3);
    }

    // Axis spokes & labels
    axes.forEach((ax, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
      const x = cx + Math.cos(ang) * maxR;
      const y = cy + Math.sin(ang) * maxR;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1;
      ctx.stroke();

      const lx = cx + Math.cos(ang) * (maxR + 22);
      const ly = cy + Math.sin(ang) * (maxR + 18);
      ctx.fillStyle = pal.text;
      ctx.font = `700 11.5px ${pal.fontSans}`;
      ctx.textAlign = "center";
      ctx.fillText(ax.label, lx, ly + 4);
    });

    // Model polygons
    models.forEach((m, idx) => {
      if (!m) return;
      const col = slotColors[idx % slotColors.length];
      ctx.beginPath();
      axes.forEach((ax, i) => {
        const val = m.scores[ax.key] || 65;
        const frac = Math.max(0.08, Math.min(1, (val - minScore) / (maxScore - minScore)));
        const r = maxR * frac;
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = pal.isDark ? 0.2 : 0.16;
      ctx.fillStyle = col;
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Vertices
      axes.forEach((ax, i) => {
        const val = m.scores[ax.key] || 65;
        const frac = Math.max(0.08, Math.min(1, (val - minScore) / (maxScore - minScore)));
        const r = maxR * frac;
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = pal.surface;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. LLM Intelligence vs Blended API Price Pareto Chart
     ------------------------------------------------------------------------ */
  function drawLlmPareto(canvas, models, providerColorFn) {
    return drawVisionScatter(canvas, models, {
      getX: (m) => (m.priceIn * 3 + m.priceOut) / 4, // Standard 3:1 blended price $/1M tokens
      getY: (m) => m.score,
      getColor: (m, pal) => providerColorFn(m.provider, pal.isDark),
      xLabel: "API 総合単価（入力3 : 出力1 加重平均 / 1Mトークン・対数軸）← 安いほど左",
      yLabel: "BenchAlign 総合スコア ↑",
      xTicks: [0.5, 1, 2, 5, 10, 20],
      xSuffix: "$",
      ySuffix: ""
    });
  }

  return {
    drawDecisionBoundary,
    drawOverfitCurve,
    drawVisionScatter,
    drawLlmRadar,
    drawLlmPareto
  };
})();
