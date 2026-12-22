/**
 * Dynamic Probability Distribution Visualizer
 * Pure Canvas Rendering Engine (Zero External Dependencies)
 * Optimized for crisp high-DPI displays and educational clarity
 */

const ChartEngine = {
  // Setup crisp high-DPI canvas
  setupCanvas(canvas) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    // Set logical vs physical dimensions
    const width = (rect.width > 0 ? rect.width : (canvas.parentElement?.clientWidth || 600));
    const height = (rect.height > 0 ? rect.height : (canvas.parentElement?.clientHeight || 300));
    
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.resetTransform?.();
    ctx.scale(dpr, dpr);
    
    return { ctx, width, height };
  },

  // 1. Module 1: Normal Distribution Drawing with Target, Mean, Specification Limits & Point Density
  renderNormalDistribution(canvasId, target = 10.0, mu = 10.0, sigma = 0.05, lsl = 9.90, usl = 10.10, xSel = 10.0, intervalProb = 0.9545, pLower = 0.02275, pUpper = 0.02275, densityAtX = 7.9788) {
    const canvas = document.getElementById(canvasId);
    const setup = this.setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;

    const pad = { top: 44, right: 45, bottom: 50, left: 60 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    // Safety checks for inputs
    if (sigma <= 0.0001) sigma = 0.0001;
    const effectiveLsl = Math.min(lsl, usl);
    const effectiveUsl = Math.max(lsl, usl);

    // Dynamic X range covering mu ± 4 sigma, target, LSL, USL, and xSel
    const minVal = Math.min(mu - 3.8 * sigma, target - 0.2 * sigma, effectiveLsl - 0.4 * sigma, xSel - 0.2 * sigma);
    const maxVal = Math.max(mu + 3.8 * sigma, target + 0.2 * sigma, effectiveUsl + 0.4 * sigma, xSel + 0.2 * sigma);
    const xMin = minVal;
    const xMax = maxVal;

    // Normal PDF formula
    const pdf = (x) => {
      const coeff = 1 / (sigma * Math.sqrt(2 * Math.PI));
      const exp = Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2));
      return coeff * exp;
    };

    const maxDensity = Math.max(pdf(mu), densityAtX || 0) * 1.30; // headroom for callout badges

    const mapX = (x) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
    const mapY = (y) => pad.top + plotH - (y / maxDensity) * plotH;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw Subtle Grid Lines
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const yVal = (maxDensity / 5) * i;
      const yPix = mapY(yVal);
      ctx.beginPath();
      ctx.moveTo(pad.left, yPix);
      ctx.lineTo(width - pad.right, yPix);
      ctx.stroke();
    }

    const stepCount = 280;

    // 1. Shaded Lower Defective Region (x < LSL) — Crimson Red
    ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.beginPath();
    ctx.moveTo(mapX(xMin), mapY(0));
    for (let i = 0; i <= stepCount; i++) {
      const curX = xMin + (i / stepCount) * (xMax - xMin);
      if (curX <= effectiveLsl) {
        ctx.lineTo(mapX(curX), mapY(pdf(curX)));
      }
    }
    ctx.lineTo(mapX(effectiveLsl), mapY(0));
    ctx.closePath();
    ctx.fill();

    // 2. Shaded Acceptable Region (LSL <= x <= USL) — Emerald Green
    ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
    ctx.beginPath();
    ctx.moveTo(mapX(effectiveLsl), mapY(0));
    for (let i = 0; i <= stepCount; i++) {
      const curX = xMin + (i / stepCount) * (xMax - xMin);
      if (curX >= effectiveLsl && curX <= effectiveUsl) {
        ctx.lineTo(mapX(curX), mapY(pdf(curX)));
      }
    }
    ctx.lineTo(mapX(effectiveUsl), mapY(0));
    ctx.closePath();
    ctx.fill();

    // 3. Shaded Upper Defective Region (x > USL) — Amber / Orange (Different color from lower tail)
    ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.beginPath();
    ctx.moveTo(mapX(effectiveUsl), mapY(0));
    for (let i = 0; i <= stepCount; i++) {
      const curX = xMin + (i / stepCount) * (xMax - xMin);
      if (curX >= effectiveUsl) {
        ctx.lineTo(mapX(curX), mapY(pdf(curX)));
      }
    }
    ctx.lineTo(mapX(xMax), mapY(0));
    ctx.closePath();
    ctx.fill();

    // 4. Normal Curve Outline
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= stepCount; i++) {
      const curX = xMin + (i / stepCount) * (xMax - xMin);
      const px = mapX(curX);
      const py = mapY(pdf(curX));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 5. Vertical Target Shaft Diameter Line (T) — Gold
    if (Math.abs(target - mu) > 0.0005) {
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(mapX(target), pad.top + 16);
      ctx.lineTo(mapX(target), pad.top + plotH);
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Target T = ${target.toFixed(2)}`, mapX(target), pad.top - 22);
    }

    // 6. Vertical Mean Line (μ) — Slate Dark
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(mapX(mu), pad.top + 16);
    ctx.lineTo(mapX(mu), pad.top + plotH);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Mean μ = ${mu.toFixed(2)} mm`, mapX(mu), pad.top - 8);

    // 7. Vertical LSL Line — Red
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(mapX(effectiveLsl), pad.top + 8);
    ctx.lineTo(mapX(effectiveLsl), pad.top + plotH);
    ctx.stroke();

    // 8. Vertical USL Line — Amber/Orange
    ctx.strokeStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(mapX(effectiveUsl), pad.top + 8);
    ctx.lineTo(mapX(effectiveUsl), pad.top + plotH);
    ctx.stroke();
    ctx.setLineDash([]); // Reset dash

    // 9. Selected Diameter Point Density Marker x & f(x)
    const xPix = mapX(xSel);
    const fxPix = mapY(pdf(xSel));

    // Pointer line from baseline to curve peak at x
    ctx.strokeStyle = '#4f46e5';
    ctx.lineWidth = 1.75;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(xPix, pad.top + plotH);
    ctx.lineTo(xPix, fxPix);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dot at (x, f(x))
    ctx.fillStyle = '#4f46e5';
    ctx.beginPath();
    ctx.arc(xPix, fxPix, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Callout badge for f(x)
    ctx.fillStyle = '#312e81';
    ctx.font = '700 11px Inter, sans-serif';
    const tagOffset = (xSel >= mu) ? 10 : -10;
    ctx.textAlign = (xSel >= mu) ? 'left' : 'right';
    ctx.fillText(`x = ${xSel.toFixed(2)} mm`, xPix + tagOffset, fxPix - 8);
    ctx.fillText(`f(x) = ${pdf(xSel).toFixed(4)} mm⁻¹`, xPix + tagOffset, fxPix + 6);

    // Region Percentages on the Chart
    // In-Spec Center Badge
    const intervalCenter = (effectiveLsl + effectiveUsl) / 2;
    const intervalBadgeX = Math.min(Math.max(mapX(intervalCenter), pad.left + 90), width - pad.right - 90);
    const intervalBadgeY = mapY(pdf(mu) * 0.40);

    ctx.fillStyle = '#065f46';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`In-Spec: ${(intervalProb * 100).toFixed(2)}%`, intervalBadgeX, intervalBadgeY);
    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillText(`(Yield: ${effectiveLsl.toFixed(2)} - ${effectiveUsl.toFixed(2)} mm)`, intervalBadgeX, intervalBadgeY + 14);

    // Lower Scrap Badge
    if (mapX(effectiveLsl) > pad.left + 45) {
      ctx.fillStyle = '#b91c1c';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillText(`< LSL: ${(pLower * 100).toFixed(2)}%`, (pad.left + mapX(effectiveLsl)) / 2, pad.top + plotH - 14);
      ctx.fillText('Scrap', (pad.left + mapX(effectiveLsl)) / 2, pad.top + plotH - 3);
    }

    // Upper Rework Badge
    if (width - pad.right - mapX(effectiveUsl) > 45) {
      ctx.fillStyle = '#b45309';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillText(`> USL: ${(pUpper * 100).toFixed(2)}%`, (mapX(effectiveUsl) + width - pad.right) / 2, pad.top + plotH - 14);
      ctx.fillText('Rework', (mapX(effectiveUsl) + width - pad.right) / 2, pad.top + plotH - 3);
    }

    // Specification Limits Labels at Bottom
    ctx.fillStyle = '#dc2626';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`LSL (${effectiveLsl.toFixed(2)})`, mapX(effectiveLsl), pad.top + plotH + 20);

    ctx.fillStyle = '#d97706';
    ctx.fillText(`USL (${effectiveUsl.toFixed(2)})`, mapX(effectiveUsl), pad.top + plotH + 20);

    // X-Axis Baseline
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top + plotH);
    ctx.lineTo(width - pad.right, pad.top + plotH);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText('Shaft Diameter x (mm)', pad.left + plotW / 2, height - 8);

    ctx.save();
    ctx.translate(16, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Probability Density f(x) [mm⁻¹]', 0, 0);
    ctx.restore();
  },

  // 2. Module 2: Exponential Distribution Drawing
  renderExponentialDistribution(canvasId, lambda = 5.0, timeT = 0.3) {
    const canvas = document.getElementById(canvasId);
    const setup = this.setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;

    const pad = { top: 30, right: 35, bottom: 45, left: 55 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    // Time domain from 0 to 4 / lambda (or minimum 1.5 seconds)
    const tMax = Math.max(1.2, 4.5 / lambda);
    const tMin = 0;

    const pdf = (t) => (t >= 0 ? lambda * Math.exp(-lambda * t) : 0);
    const maxDensity = lambda * 1.1;

    const mapX = (t) => pad.left + (t / tMax) * plotW;
    const mapY = (y) => pad.top + plotH - (y / maxDensity) * plotH;

    ctx.clearRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const yPix = mapY((maxDensity / 5) * i);
      ctx.beginPath();
      ctx.moveTo(pad.left, yPix);
      ctx.lineTo(width - pad.right, yPix);
      ctx.stroke();
    }

    // Shaded Area for P(T <= t)
    const stepCount = 200;
    ctx.fillStyle = 'rgba(2, 132, 199, 0.28)';
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapY(0));
    for (let i = 0; i <= stepCount; i++) {
      const curT = (i / stepCount) * tMax;
      if (curT <= timeT) {
        ctx.lineTo(mapX(curT), mapY(pdf(curT)));
      }
    }
    ctx.lineTo(mapX(timeT), mapY(0));
    ctx.closePath();
    ctx.fill();

    // Exponential Curve Outline
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= stepCount; i++) {
      const curT = (i / stepCount) * tMax;
      const px = mapX(curT);
      const py = mapY(pdf(curT));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Threshold Marker (t)
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(mapX(timeT), pad.top);
    ctx.lineTo(mapX(timeT), pad.top + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Text Annotations
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Target Cutoff t = ${timeT.toFixed(2)}s`, mapX(timeT), pad.top - 10);

    // Cumulative probability text inside shaded area
    const prob = (1 - Math.exp(-lambda * timeT)) * 100;
    ctx.fillStyle = '#0369a1';
    ctx.font = '700 12px Inter, sans-serif';
    const labelX = Math.min(mapX(timeT / 2), width - pad.right - 60);
    ctx.fillText(`P(T ≤ ${timeT.toFixed(2)}s) = ${prob.toFixed(1)}%`, labelX, mapY(pdf(0) * 0.35));

    // Baseline
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top + plotH);
    ctx.lineTo(width - pad.right, pad.top + plotH);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText('Inter-arrival Time t (seconds)', pad.left + plotW / 2, height - 8);

    ctx.save();
    ctx.translate(16, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Arrival Density f(t) = λe^(-λt)', 0, 0);
    ctx.restore();
  },

  // 3. Module 3: Central Limit Theorem Drawing
  renderCLTDistribution(canvasId, distType = 'skewed', sampleSize = 30) {
    const canvas = document.getElementById(canvasId);
    const setup = this.setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;

    const pad = { top: 30, right: 35, bottom: 45, left: 55 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    // Time domain 0 to 30 mins
    const xMin = 0;
    const xMax = 30;
    const mu = 12.5;
    const popSigma = 8.2;
    const se = popSigma / Math.sqrt(sampleSize); // Standard Error

    const mapX = (x) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;

    ctx.clearRect(0, 0, width, height);

    // Draw Skewed Population (Background representation)
    ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([2, 2]);

    const popPdf = (x) => {
      // Gamma-like right skewed approximation
      if (x < 1) return 0;
      const k = 2.2;
      const theta = 5.5;
      return (Math.pow(x, k - 1) * Math.exp(-x / theta)) / 35;
    };

    ctx.beginPath();
    ctx.moveTo(mapX(0), pad.top + plotH);
    for (let i = 0; i <= 100; i++) {
      const curX = (i / 100) * xMax;
      const py = pad.top + plotH - popPdf(curX) * plotH * 1.8;
      ctx.lineTo(mapX(curX), py);
    }
    ctx.lineTo(mapX(xMax), pad.top + plotH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Sample Mean Normal Curve (Gaussian from CLT)
    const normPdf = (x) => {
      const coeff = 1 / (se * Math.sqrt(2 * Math.PI));
      const exp = Math.exp(-0.5 * Math.pow((x - mu) / se, 2));
      return coeff * exp;
    };

    const maxNormDensity = normPdf(mu);
    const mapNormY = (y) => pad.top + plotH - (y / (maxNormDensity * 1.2)) * plotH;

    // Shaded CLT Bell Curve
    ctx.fillStyle = 'rgba(124, 58, 237, 0.28)';
    ctx.beginPath();
    ctx.moveTo(mapX(0), pad.top + plotH);
    for (let i = 0; i <= 200; i++) {
      const curX = (i / 200) * xMax;
      ctx.lineTo(mapX(curX), mapNormY(normPdf(curX)));
    }
    ctx.lineTo(mapX(xMax), pad.top + plotH);
    ctx.closePath();
    ctx.fill();

    // Outline
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const curX = (i / 200) * xMax;
      const px = mapX(curX);
      const py = mapNormY(normPdf(curX));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Center Mean Marker
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(mapX(mu), pad.top);
    ctx.lineTo(mapX(mu), pad.top + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label Annotations
    ctx.fillStyle = '#6b21a8';
    ctx.font = '700 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Batch Means Distribution: N(μ=${mu}, SE=${se.toFixed(2)})`, mapX(mu), pad.top - 10);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillText('Grey Area: Raw Skewed Individual Orders', pad.left + 120, pad.top + 35);
    ctx.fillText('Purple Curve: Converged Gaussian Batch Averages', pad.left + 140, pad.top + 50);

    // Baseline
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top + plotH);
    ctx.lineTo(width - pad.right, pad.top + plotH);
    ctx.stroke();

    // X-Axis
    ctx.fillStyle = '#64748b';
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText('Fulfillment & Processing Time (minutes)', pad.left + plotW / 2, height - 8);
  }
};

window.ChartEngine = ChartEngine;

