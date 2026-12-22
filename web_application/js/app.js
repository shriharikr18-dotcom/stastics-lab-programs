/**
 * Continuous Probability Distributions Application
 * Core Application Controller, Statistical Math Engine & Reactive Navigation
 */

// ============================================================================
// Statistical Mathematical Calculations Engine
// ============================================================================
const StatsMath = {
  // High-precision Abramowitz & Stegun error function approximation (formula 7.1.26)
  // Accuracy within 1.5e-7 across entire real domain
  erf(x) {
    const sign = x >= 0 ? 1 : -1;
    x = Math.abs(x);
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;
    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return sign * y;
  },

  // Standard Normal Cumulative Distribution Function: Φ(z) = P(Z <= z)
  normalCDF(x, mu = 0, sigma = 1) {
    if (sigma <= 0) return 0;
    const z = (x - mu) / sigma;
    return 0.5 * (1.0 + this.erf(z / Math.SQRT2));
  },

  // Normal Probability Density Function: f(x)
  normalPDF(x, mu = 0, sigma = 1) {
    if (sigma <= 0) return 0;
    const coeff = 1.0 / (sigma * Math.sqrt(2 * Math.PI));
    const exponent = -0.5 * Math.pow((x - mu) / sigma, 2);
    return coeff * Math.exp(exponent);
  },

  // Full Statistical Evaluation for Normal Manufacturing Quality Control Module
  evaluateNormalModule(target, mu, sigma, lsl, usl, xSel) {
    // 1. Validation Checks
    if (sigma <= 0) {
      return {
        isValid: false,
        error: 'Standard deviation σ must be strictly positive (σ > 0).'
      };
    }
    if (lsl >= usl) {
      return {
        isValid: false,
        error: `Lower specification limit (${lsl.toFixed(2)} mm) must be strictly less than Upper specification limit (${usl.toFixed(2)} mm).`
      };
    }

    // 2. Standardized Z-Scores
    const zLsl = (lsl - mu) / sigma;
    const zUsl = (usl - mu) / sigma;
    const zSel = (xSel - mu) / sigma;

    // 3. Normal CDF Lookups & Cumulative Probabilities
    const phiLsl = this.normalCDF(lsl, mu, sigma);
    const phiUsl = this.normalCDF(usl, mu, sigma);

    // Interval probability between lower and upper limits
    const pInterval = Math.max(0, Math.min(1, phiUsl - phiLsl));

    // Probability below lower limit (undersized scrap)
    const pLower = Math.max(0, Math.min(1, phiLsl));

    // Probability above upper limit (oversized rework)
    const pUpper = Math.max(0, Math.min(1, 1.0 - phiUsl));

    // Expected percentage of defective products
    const pDefect = Math.max(0, Math.min(1, pLower + pUpper));
    const ppm = Math.round(pDefect * 1000000);

    // Probability density at selected diameter x
    const densityAtX = this.normalPDF(xSel, mu, sigma);

    // 4. Process Capability Indices
    const cp = (usl - lsl) / (6 * sigma);
    const cpu = (usl - mu) / (3 * sigma);
    const cpl = (mu - lsl) / (3 * sigma);
    const cpk = Math.min(cpu, cpl);

    // Machine Centering Bias
    const bias = mu - target;

    return {
      isValid: true,
      target,
      mu,
      sigma,
      lsl,
      usl,
      xSel,
      zLsl,
      zUsl,
      zSel,
      phiLsl,
      phiUsl,
      pInterval,
      pLower,
      pUpper,
      pDefect,
      ppm,
      densityAtX,
      cp,
      cpk,
      bias
    };
  }
};

// ============================================================================
// Application Controller
// ============================================================================
const app = {
  currentView: 'home',

  init() {
    this.setupNavigation();
    this.setupNormalModuleListeners();
    this.setupOtherModuleListeners();
    this.handleInitialRoute();
    this.setupResizeListener();

    // Perform initial calculation on load
    this.updateNormalModule();
  },

  // Setup tab and routing navigation
  setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        this.navigateTo(target);
      });
    });

    // Support browser back/forward navigation via URL hash
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && ['home', 'normal', 'exponential', 'clt'].includes(hash)) {
        this.switchView(hash);
      }
    });
  },

  handleInitialRoute() {
    const hash = window.location.hash.replace('#', '');
    if (hash && ['home', 'normal', 'exponential', 'clt'].includes(hash)) {
      this.switchView(hash);
    } else {
      this.switchView('home');
    }
  },

  navigateTo(viewId) {
    window.location.hash = viewId;
    this.switchView(viewId);
  },

  switchView(viewId) {
    this.currentView = viewId;

    const allViews = document.querySelectorAll('.page-view');
    allViews.forEach((view) => view.classList.remove('active'));

    const activeView = document.getElementById(`view-${viewId}`);
    if (activeView) activeView.classList.add('active');

    const navButtons = document.querySelectorAll('.nav-item');
    navButtons.forEach((btn) => {
      if (btn.getAttribute('data-target') === viewId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      this.renderCurrentChart();
    }, 50);
  },

  renderCurrentChart() {
    if (!window.ChartEngine) return;

    if (this.currentView === 'normal') {
      this.updateNormalModule();
    } else if (this.currentView === 'exponential') {
      const lambda = parseFloat(document.getElementById('exp-rate')?.value || 5.0);
      const timeT = parseFloat(document.getElementById('exp-time')?.value || 0.3);
      window.ChartEngine.renderExponentialDistribution('exponentialChartCanvas', lambda, timeT);
    } else if (this.currentView === 'clt') {
      const distType = document.getElementById('clt-distribution-type')?.value || 'skewed';
      const sampleSize = parseInt(document.getElementById('clt-sample-size')?.value || 30, 10);
      window.ChartEngine.renderCLTDistribution('cltChartCanvas', distType, sampleSize);
    }
  },

  // ==========================================================================
  // Module 1: Normal Distribution Controller & Reactive Math
  // ==========================================================================
  updateNormalModule(syncSource = null) {
    // 1. Retrieve elements
    const targetRange = document.getElementById('norm-target');
    const targetNum = document.getElementById('norm-target-num');
    const meanRange = document.getElementById('norm-mean');
    const meanNum = document.getElementById('norm-mean-num');
    const stdRange = document.getElementById('norm-std');
    const stdNum = document.getElementById('norm-std-num');
    const lslNum = document.getElementById('norm-lsl');
    const uslNum = document.getElementById('norm-usl');
    const xSelRange = document.getElementById('norm-x-sel');
    const xSelNum = document.getElementById('norm-x-sel-num');

    const alertBox = document.getElementById('norm-validation-alert');
    const alertMsg = document.getElementById('norm-validation-msg');

    // Dual-Input Synchronization
    if (syncSource === 'target-range' && targetNum && targetRange) targetNum.value = targetRange.value;
    if (syncSource === 'target-num' && targetRange && targetNum) targetRange.value = targetNum.value;

    if (syncSource === 'mean-range' && meanNum && meanRange) meanNum.value = meanRange.value;
    if (syncSource === 'mean-num' && meanRange && meanNum) meanRange.value = meanNum.value;

    if (syncSource === 'std-range' && stdNum && stdRange) stdNum.value = stdRange.value;
    if (syncSource === 'std-num' && stdRange && stdNum) stdRange.value = stdNum.value;

    if (syncSource === 'x-range' && xSelNum && xSelRange) xSelNum.value = xSelRange.value;
    if (syncSource === 'x-num' && xSelRange && xSelNum) xSelRange.value = xSelNum.value;

    // Parse input values
    const target = parseFloat(targetNum?.value ?? 10.0);
    const mu = parseFloat(meanNum?.value ?? 10.0);
    const sigma = parseFloat(stdNum?.value ?? 0.05);
    const lsl = parseFloat(lslNum?.value ?? 9.90);
    const usl = parseFloat(uslNum?.value ?? 10.10);
    const xSel = parseFloat(xSelNum?.value ?? 10.0);

    // Update parameter display badges
    const targetValBadge = document.getElementById('norm-target-val');
    if (targetValBadge) targetValBadge.textContent = `${target.toFixed(2)} mm`;

    const meanValBadge = document.getElementById('norm-mean-val');
    if (meanValBadge) meanValBadge.textContent = `${mu.toFixed(2)} mm`;

    const stdValBadge = document.getElementById('norm-std-val');
    if (stdValBadge) stdValBadge.textContent = `${sigma.toFixed(3)} mm`;

    const lslValBadge = document.getElementById('norm-lsl-val');
    if (lslValBadge) lslValBadge.textContent = `${lsl.toFixed(2)} mm`;

    const uslValBadge = document.getElementById('norm-usl-val');
    if (uslValBadge) uslValBadge.textContent = `${usl.toFixed(2)} mm`;

    const xSelValBadge = document.getElementById('norm-x-sel-val');
    if (xSelValBadge) xSelValBadge.textContent = `${xSel.toFixed(3)} mm`;

    // 2. Perform Statistical Calculations
    const res = StatsMath.evaluateNormalModule(target, mu, sigma, lsl, usl, xSel);

    // 3. Handle Validation
    if (!res.isValid) {
      if (alertBox && alertMsg) {
        alertMsg.textContent = res.error;
        alertBox.classList.add('visible');
      }
      return;
    } else {
      if (alertBox) alertBox.classList.remove('visible');
    }

    // 4. Update Prominent Interval Banner
    const intervalPct = document.getElementById('norm-interval-pct');
    if (intervalPct) intervalPct.textContent = `${(res.pInterval * 100).toFixed(3)}%`;

    const intervalDec = document.getElementById('norm-interval-dec');
    if (intervalDec) intervalDec.textContent = `p = ${res.pInterval.toFixed(6)} (Yield)`;

    const intervalSubtext = document.getElementById('norm-interval-subtext');
    if (intervalSubtext) intervalSubtext.textContent = `P(${lsl.toFixed(2)} mm ≤ X ≤ ${usl.toFixed(2)} mm)`;

    // 5. Update 6 Calculation Metric Cards
    // Card 1: Density at selected diameter x
    const densityVal = document.getElementById('norm-density-val');
    if (densityVal) densityVal.innerHTML = `${res.densityAtX.toFixed(4)}<span class="metric-unit-text">mm⁻¹</span>`;
    const densityTag = document.getElementById('norm-density-tag');
    if (densityTag) densityTag.textContent = `f(${xSel.toFixed(2)} mm)`;

    // Card 2: Probability between limits
    const yieldCardVal = document.getElementById('norm-yield-card-val');
    if (yieldCardVal) yieldCardVal.textContent = `${(res.pInterval * 100).toFixed(3)}%`;

    // Card 3: Expected Defective Products
    const defectCardVal = document.getElementById('norm-defect-card-val');
    if (defectCardVal) defectCardVal.textContent = `${(res.pDefect * 100).toFixed(3)}%`;
    const ppmTag = document.getElementById('norm-ppm-tag');
    if (ppmTag) ppmTag.textContent = `${res.ppm.toLocaleString()} PPM`;

    // Card 4: Probability below Lower Limit
    const pLowerVal = document.getElementById('norm-p-lower-val');
    if (pLowerVal) pLowerVal.textContent = `${(res.pLower * 100).toFixed(3)}%`;

    // Card 5: Probability above Upper Limit
    const pUpperVal = document.getElementById('norm-p-upper-val');
    if (pUpperVal) pUpperVal.textContent = `${(res.pUpper * 100).toFixed(3)}%`;

    // Card 6: Process Capability
    const cpCardVal = document.getElementById('norm-cp-card-val');
    if (cpCardVal) cpCardVal.textContent = `${res.cp.toFixed(2)} / ${res.cpk.toFixed(2)}`;
    const cpBadge = document.getElementById('norm-cp-badge');
    if (cpBadge) {
      if (res.cpk >= 1.67) {
        cpBadge.className = 'metric-badge badge-success';
        cpBadge.textContent = 'Six Sigma Capable (≥ 1.67)';
      } else if (res.cpk >= 1.33) {
        cpBadge.className = 'metric-badge badge-success';
        cpBadge.textContent = 'Industry Capable (≥ 1.33)';
      } else if (res.cpk >= 1.0) {
        cpBadge.className = 'metric-badge badge-warning';
        cpBadge.textContent = 'Marginally Capable (1.0-1.33)';
      } else {
        cpBadge.className = 'metric-badge badge-danger';
        cpBadge.textContent = 'Needs Tuning (< 1.0)';
      }
    }

    // 6. Update Step-by-Step Breakdown
    const step1Math = document.getElementById('step1-math');
    if (step1Math) {
      step1Math.textContent = `Z_LSL = (${lsl.toFixed(2)} - ${mu.toFixed(2)}) / ${sigma.toFixed(3)} = ${res.zLsl.toFixed(3)} | Z_USL = (${usl.toFixed(2)} - ${mu.toFixed(2)}) / ${sigma.toFixed(3)} = ${res.zUsl.toFixed(3)}`;
    }

    const step2Math = document.getElementById('step2-math');
    if (step2Math) {
      step2Math.textContent = `Φ(Z_LSL) = ${res.phiLsl.toFixed(6)} (${(res.pLower * 100).toFixed(3)}% Scrap) | Φ(Z_USL) = ${res.phiUsl.toFixed(6)}`;
    }

    const step3Math = document.getElementById('step3-math');
    if (step3Math) {
      step3Math.textContent = `P(${lsl.toFixed(2)} ≤ X ≤ ${usl.toFixed(2)}) = ${res.phiUsl.toFixed(6)} - ${res.phiLsl.toFixed(6)} = ${res.pInterval.toFixed(6)} (${(res.pInterval * 100).toFixed(3)}% In-Spec Yield)`;
    }

    const step4Math = document.getElementById('step4-math');
    if (step4Math) {
      step4Math.textContent = `f(${xSel.toFixed(2)} mm) = [1 / (${sigma.toFixed(3)} × √(2π))] × exp[-0.5 × ((${xSel.toFixed(2)} - ${mu.toFixed(2)}) / ${sigma.toFixed(3)})²] = ${res.densityAtX.toFixed(4)} mm⁻¹`;
    }

    const step5Math = document.getElementById('step5-math');
    if (step5Math) {
      step5Math.textContent = `Target Offset (μ - T) = ${res.bias.toFixed(3)} mm | Total Non-Conforming = ${(res.pDefect * 100).toFixed(3)}% (${res.ppm.toLocaleString()} PPM)`;
    }

    // 7. Update Plain-Language Quality Control Interpretation
    this.updateNormalInterpretation(res);

    // 8. Render Dynamic Chart Canvas Immediately
    if (window.ChartEngine) {
      window.ChartEngine.renderNormalDistribution(
        'normalChartCanvas',
        res.target,
        res.mu,
        res.sigma,
        res.lsl,
        res.usl,
        res.xSel,
        res.pInterval,
        res.pLower,
        res.pUpper,
        res.densityAtX
      );
    }
  },

  // Generate plain-language engineering quality diagnosis
  updateNormalInterpretation(res) {
    const statusBar = document.getElementById('norm-status-bar');
    const statusTitle = document.getElementById('norm-status-title');
    const textContainer = document.getElementById('norm-interpretation-text');

    if (!statusBar || !statusTitle || !textContainer) return;

    const defectPct = (res.pDefect * 100).toFixed(2);
    const scrapPct = (res.pLower * 100).toFixed(2);
    const reworkPct = (res.pUpper * 100).toFixed(2);
    const yieldPct = (res.pInterval * 100).toFixed(2);
    const ppm = res.ppm.toLocaleString();

    let statusClass = 'status-alert';
    let titleText = 'Sub-Standard Quality: Action Required';

    if (res.ppm <= 3.4 && res.cpk >= 1.5) {
      statusClass = 'status-active';
      titleText = 'World-Class Quality: Six Sigma Certified';
    } else if (res.ppm <= 2700 && res.cpk >= 1.33) {
      statusClass = 'status-active';
      titleText = 'Acceptable Production Quality: 4-Sigma Standard';
    } else if (res.cpk >= 1.0) {
      statusClass = 'status-alert';
      titleText = 'Marginal Capability: Moderate Defect Risk';
    }

    statusBar.className = `status-indicator-bar ${statusClass}`;
    statusTitle.textContent = titleText;

    // Plain-language operational interpretation paragraphs
    const approxDefectsPer1000 = Math.round(res.pDefect * 1000);
    const approxScrapPer1000 = Math.round(res.pLower * 1000);
    const approxReworkPer1000 = Math.round(res.pUpper * 1000);

    const centeringFeedback = Math.abs(res.bias) < 0.005
      ? `The machining process is <strong>perfectly centered</strong> on the target diameter of ${res.target.toFixed(2)} mm.`
      : `The CNC process exhibits a <strong>centering offset bias of ${res.bias > 0 ? '+' : ''}${res.bias.toFixed(3)} mm</strong> from the ${res.target.toFixed(2)} mm target.`;

    const targetSigma3 = ((res.usl - res.lsl) / 6).toFixed(3);
    const targetSigma6 = ((res.usl - res.lsl) / 12).toFixed(3);

    textContainer.innerHTML = `
      <p>
        <strong>Production Yield Summary:</strong> Under the current parameters (μ = ${res.mu.toFixed(2)} mm, σ = ${res.sigma.toFixed(3)} mm), 
        <strong>${yieldPct}%</strong> of machined shafts meet the required [${res.lsl.toFixed(2)}, ${res.usl.toFixed(2)}] mm tolerance window.
        Expected non-conforming product rate is <strong>${defectPct}%</strong> (${ppm} PPM).
      </p>
      <div class="insights-checklist">
        <div class="insight-row">
          <span class="check-icon">🏭</span>
          <div>
            <strong>Operational Impact:</strong> In a production run of 1,000 shafts, approximately 
            <strong>${approxDefectsPer1000} shafts</strong> will fail inspection:
            <strong>${approxScrapPer1000} undersized shafts (${scrapPct}%)</strong> must be completely scrapped at raw material loss, while 
            <strong>${approxReworkPer1000} oversized shafts (${reworkPct}%)</strong> will require secondary lathe machining rework.
          </div>
        </div>
        <div class="insight-row">
          <span class="check-icon">🎯</span>
          <div>
            <strong>Machine Centering:</strong> ${centeringFeedback}
            Process capability indices are <strong>C<sub>p</sub> = ${res.cp.toFixed(2)}</strong> and <strong>C<sub>pk</sub> = ${res.cpk.toFixed(2)}</strong>.
            ${res.cp < 1.0 ? 'Because C<sub>p</sub> < 1.0, the intrinsic process variation (6σ) is wider than the tolerance specification band (USL - LSL).' : 'The process spread fits within specification limits.'}
          </div>
        </div>
        <div class="insight-row">
          <span class="check-icon">💡</span>
          <div>
            <strong>Engineering Action Plan:</strong> To achieve 3-Sigma quality (≥ 99.73% yield / ≤ 2,700 PPM), 
            the process standard deviation must be reduced to <strong>σ ≤ ${targetSigma3} mm</strong>.
            To achieve world-class <strong>Six Sigma quality</strong> (C<sub>p</sub> ≥ 2.0 / ≤ 3.4 PPM), 
            vibration and tool thermal drift must be suppressed to <strong>σ ≤ ${targetSigma6} mm</strong>.
          </div>
        </div>
      </div>
    `;
  },

  // Setup reactive input listeners for Module 1
  setupNormalModuleListeners() {
    const inputs = [
      { id: 'norm-target', event: 'input', source: 'target-range' },
      { id: 'norm-target-num', event: 'input', source: 'target-num' },
      { id: 'norm-mean', event: 'input', source: 'mean-range' },
      { id: 'norm-mean-num', event: 'input', source: 'mean-num' },
      { id: 'norm-std', event: 'input', source: 'std-range' },
      { id: 'norm-std-num', event: 'input', source: 'std-num' },
      { id: 'norm-lsl', event: 'input', source: 'lsl' },
      { id: 'norm-usl', event: 'input', source: 'usl' },
      { id: 'norm-x-sel', event: 'input', source: 'x-range' },
      { id: 'norm-x-sel-num', event: 'input', source: 'x-num' }
    ];

    inputs.forEach(({ id, event, source }) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener(event, () => this.updateNormalModule(source));
        el.addEventListener('change', () => this.updateNormalModule(source));
      }
    });

    document.getElementById('norm-calc-btn')?.addEventListener('click', () => {
      this.updateNormalModule();
      this.flashStatus('norm-calc-btn', '✓ Calculations & Chart Updated');
    });
  },

  // Setup listeners for other modules
  setupOtherModuleListeners() {
    // Module 2
    const expRate = document.getElementById('exp-rate');
    const expRateVal = document.getElementById('exp-rate-val');
    expRate?.addEventListener('input', (e) => {
      if (expRateVal) expRateVal.textContent = `${parseFloat(e.target.value).toFixed(1)} req/s`;
      this.renderCurrentChart();
    });

    const expTime = document.getElementById('exp-time');
    const expTimeVal = document.getElementById('exp-time-val');
    expTime?.addEventListener('input', (e) => {
      if (expTimeVal) expTimeVal.textContent = `${parseFloat(e.target.value).toFixed(2)} s`;
      this.renderCurrentChart();
    });

    document.getElementById('exp-calc-btn')?.addEventListener('click', () => {
      this.renderCurrentChart();
      this.flashStatus('exp-calc-btn', '✓ Traffic Model Synced');
    });

    // Module 3
    const cltSampleSize = document.getElementById('clt-sample-size');
    const cltSampleSizeVal = document.getElementById('clt-sample-size-val');
    cltSampleSize?.addEventListener('input', (e) => {
      if (cltSampleSizeVal) cltSampleSizeVal.textContent = `n = ${e.target.value}`;
      this.renderCurrentChart();
    });

    const cltNumSamples = document.getElementById('clt-num-samples');
    const cltNumSamplesVal = document.getElementById('clt-num-samples-val');
    cltNumSamples?.addEventListener('input', (e) => {
      if (cltNumSamplesVal) cltNumSamplesVal.textContent = `${parseInt(e.target.value).toLocaleString()} batches`;
    });

    document.getElementById('clt-distribution-type')?.addEventListener('change', () => {
      this.renderCurrentChart();
    });

    document.getElementById('clt-calc-btn')?.addEventListener('click', () => {
      this.renderCurrentChart();
      this.flashStatus('clt-calc-btn', '✓ Simulation Ready');
    });
  },

  flashStatus(btnId, message) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const originalText = btn.textContent;
    btn.textContent = message;
    btn.style.opacity = '0.85';
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.opacity = '1';
    }, 1200);
  },

  setupResizeListener() {
    window.addEventListener('resize', () => {
      this.renderCurrentChart();
    });
  }
};

window.app = app;
window.StatsMath = StatsMath;

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
