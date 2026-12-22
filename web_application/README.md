# Continuous Probability Distributions: Industry Applications
### Interactive AIML Educational Web Application

An interactive, responsive educational web application designed for undergraduate AIML students. The application bridges statistical probability theory with practical production engineering challenges.

---

## 🚀 Getting Started

The application is built using standard, lightweight web technologies (HTML5, CSS3, modern JavaScript with zero heavy external build dependencies). It runs out-of-the-box in any modern browser.

### Option 1: Direct File Opening
Double-click `index.html` to open it in your default web browser (Chrome, Safari, Firefox, Edge).

### Option 2: Local HTTP Server (Python)
Run the following in your terminal:
```bash
python3 -m http.server 8000
```
Then navigate to: `http://localhost:8000`

---

## 📂 Architecture & File Structure

```
├── index.html          # Semantic application shell, navigation bar, and module layouts
├── css/
│   └── styles.css      # Modern responsive design system, typography, cards & grid layout
├── js/
│   ├── app.js          # Router, page navigation state, slider event handlers
│   └── charts.js       # Dynamic Canvas charting engine for probability distributions
└── README.md           # Documentation and incremental roadmap
```

---

## 📌 Implementation Checklist (Prompt 1)

Each of the three industry modules implements the complete 6-part pedagogical structure:

| Required Section | Normal Distribution (Module 1) | Exponential Distribution (Module 2) | Central Limit Theorem (Module 3) |
| :--- | :--- | :--- | :--- |
| **1. Industry Problem Statement** | Automotive CNC piston ring manufacturing tolerances & scrap minimization | Cloud API gateway request traffic, keep-alive timeouts & autoscaling | Smart warehouse parcel picking times & batch delivery SLA stabilization |
| **2. Input Parameters** | Mean ($\mu$), Std Dev ($\sigma$), LSL, USL | Rate ($\lambda$ req/s), Time cutoff ($t$ sec) | Item skew type, Batch size ($n$), Sim iterations |
| **3. Mathematical Formula** | Gaussian PDF & Process Capability ($C_p$) | Exponential PDF & CDF memoryless property | CLT Convergence formula & Standard Error |
| **4. Calculation Section** | Yield %, Defect Rate (PPM), Z-scores | Expected wait $E[T]$, $P(T \le t)$, $P(T > t)$ | Population $\mu, \sigma$, Standard Error, 95% SLA |
| **5. Dynamic Visualization** | Bell curve with tolerance lines & defect tail shading | Exponential decay curve with cumulative integral | Skewed population vs Gaussian batch mean comparison |
| **6. Interpretation of Results** | Six Sigma quality diagnosis & tooling recommendations | Server idle connection & microservice scaling advice | Risk pooling & why mini-batch gradient descent works |

---

## 🔄 Incremental Development Roadmap
- **Prompt 1 (Completed):** Navigation, page layouts, interactive sliders, chart canvas engine, and UI scaffolding.
- **Prompt 2 (Completed):** Full implementation of Module 1: Normal Distribution — Manufacturing Quality Control.
  - Illustrative example loaded ($T = 10\text{ mm}, \mu = 10\text{ mm}, \sigma = 0.05\text{ mm}, \text{LSL} = 9.90\text{ mm}, \text{USL} = 10.10\text{ mm}$).
  - Live calculations for $f(x)$, $P(\text{LSL} \le X \le \text{USL})$, $P(X < \text{LSL})$, $P(X > \text{USL})$, defect percentage, PPM, $C_p$, and $C_{pk}$.
  - Real-time input validation ($\sigma > 0$ and $\text{LSL} < \text{USL}$).
  - Dynamic bell-shaped canvas curve shading acceptable region (green) and two defective regions in different colors (red scrap and amber rework).
  - Selected diameter inspection marker and plain-language quality-control diagnosis.
- **Prompt 3 (Upcoming):** Implementation of Module 2 (Exponential Distribution — Cloud Request Inter-arrival Time).


