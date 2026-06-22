<div align="center">

# 🌞 Aditya-L1 Solar Flare Monitor & Forecaster

### 🚀 Explainable AI Framework for Solar Flare Nowcasting & Forecasting using Real Aditya-L1 X-ray Observations

<p align="center">
<img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=600&size=26&duration=3500&pause=1000&color=F7A41D&center=true&vCenter=true&width=1000&lines=Forecasting+Solar+Flares+using+Aditya-L1+Data;Real-Time+Space+Weather+Intelligence;Machine+Learning+%7C+Scientific+Computing+%7C+Explainable+AI;Soft+X-ray+%2B+Hard+X-ray+Fusion;Protecting+Earth+through+Space+Weather+Analytics+🌍" />
</p>

<p align="center">

<img src="https://img.shields.io/github/stars/venkatanaveen2078909-rgb/aditya-l1-solar-flare-forecasting?style=for-the-badge&logo=github" />

<img src="https://img.shields.io/github/forks/venkatanaveen2078909-rgb/aditya-l1-solar-flare-forecasting?style=for-the-badge&logo=github" />

<img src="https://img.shields.io/github/license/venkatanaveen2078909-rgb/aditya-l1-solar-flare-forecasting?style=for-the-badge" />

<img src="https://img.shields.io/github/last-commit/venkatanaveen2078909-rgb/aditya-l1-solar-flare-forecasting?style=for-the-badge" />

</p>

<p align="center">

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge\&logo=python\&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge\&logo=typescript\&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge\&logo=react\&logoColor=61DAFB)
![Machine Learning](https://img.shields.io/badge/Machine%20Learning-FF6F00?style=for-the-badge\&logo=scikitlearn\&logoColor=white)
![ISRO](https://img.shields.io/badge/ISRO-Aditya--L1-orange?style=for-the-badge)

</p>

---

### 🌌 Space Weather Intelligence Powered by Real Aditya-L1 Observations

</div>

---

# 📌 Overview

Solar flares are sudden, intense bursts of electromagnetic radiation originating from the release of magnetic energy in the solar atmosphere.

Extreme solar activity can significantly impact:

* 🛰️ Satellite Communications
* 📡 GPS Navigation Systems
* ⚡ Power Grid Infrastructure
* 🌍 Space Weather Operations

This project presents a complete **end-to-end Explainable AI system** that performs:

## 🔥 Solar Flare Nowcasting

Real-time detection and classification of ongoing solar flares.

## ⏳ Solar Flare Forecasting

Prediction of future flare events by identifying precursor signatures in combined Soft and Hard X-ray observations.

The system uses real observations from:

| Instrument | Description                                              |
| ---------- | -------------------------------------------------------- |
| **SoLEXS** | Solar Low Energy X-ray Spectrometer (Soft X-rays)        |
| **HEL1OS** | High Energy L1 Orbiting X-ray Spectrometer (Hard X-rays) |

---

# 🏆 Key Highlights

✅ Real Aditya-L1 Data Pipeline

✅ Automated FITS Processing

✅ Multi-Instrument Data Fusion

✅ Soft X-ray + Hard X-ray Integration

✅ Automated Flare Detection

✅ Unified Master Flare Catalogue

✅ Machine Learning Forecasting Engine

✅ Explainable AI Predictions

✅ Interactive Mission Control Dashboard

✅ Real-Time Scientific Visualization

---

# 📸 Dashboard Preview

<div align="center">

<img src="./screenshots/dashboard.png" width="95%">

</div>

---

# 🏗️ System Architecture

```mermaid
flowchart TD

A[Aditya-L1 SoLEXS FITS] --> C[Data Extraction Pipeline]

B[Aditya-L1 HEL1OS FITS] --> C

C --> D[Feature Engineering]

D --> E[Independent Flare Detection]

E --> F[Unified Master Flare Catalogue]

F --> G[Machine Learning Forecast Engine]

G --> H[Explainability Layer]

H --> I[Interactive Dashboard]

I --> J[Real-Time Space Weather Alerts]
```

---

# ⚙️ Feature Engineering

The pipeline extracts scientifically meaningful precursor signatures directly from Aditya-L1 telemetry.

## ☀️ SoLEXS Features

* Soft X-ray Flux
* Flux Slope (dF/dt)
* Rolling Mean
* Rolling Variance
* Peak Flux Intensity
* Temporal Derivatives

## ⚡ HEL1OS Features

* Hard X-ray Count Rates
* High-Energy Spectral Hardening Ratio
* CdTe Microburst Variance
* Energy Band Statistics
* High-Energy Burst Detection

## 🔬 Derived Features

* Soft/Hard X-ray Correlation
* Cross-Instrument Synchronization
* Precursor Signature Detection
* Multi-Scale Temporal Variability

---

# 🤖 Machine Learning Pipeline

Current Model:

```text
Logistic Regression Classifier
```

Prediction Horizon:

```text
15 Minutes Before Flare Peak
```

Forecast Output:

```text
Probability of Flare in Next N Minutes
```

Example:

```text
🚨 ALERT

Forecast: M-Class Flare Likely

Confidence: 84%

Lead Time: 14.2 Minutes
```

---

# 🧠 Explainable AI

Every prediction is fully traceable.

Example:

```text
Prediction Triggered Because:

✓ Soft X-ray slope increased by 5.3×

✓ Spectral hardening detected

✓ CdTe microburst variance exceeded threshold

✓ Cross-instrument correlation increased
```

No black-box predictions.

---

# 📊 Generated Outputs

## Master Flare Catalogue

```text
flare_catalog.csv
```

Contains:

| Event ID | Start Time | Peak Time | End Time | Peak Intensity | Classification |
| -------- | ---------- | --------- | -------- | -------------- | -------------- |

---

## Trained Model

```text
model_weights.json
```

---

## Feature Dataset

```text
real_aditya_l1_telemetry.csv
```

---

# 📂 Project Structure

```bash
.
├── data/
│   ├── solexs/
│   ├── hel1os/
│   └── processed/
│
├── src/
│   ├── components/
│   ├── data/
│   ├── App.tsx
│   └── ...
│
├── models/
│   └── model_weights.json
│
├── scripts/
│   ├── feature_engineering.py
│   ├── train_model.py
│   └── generate_catalog.py
│
├── screenshots/
├── reports/
├── server.ts
├── README.md
└── walkthrough.md
```

---

# 🚀 Quick Start

## Clone Repository

```bash
git clone https://github.com/venkatanaveen2078909-rgb/aditya-l1-solar-flare-monitor-forecaster.git

cd aditya-l1-solar-flare-monitor-forecaster
```

## Install Frontend Dependencies

```bash
npm install
```

## Install Python Dependencies

```bash
pip install -r requirements.txt
```

## Run Development Server

```bash
npm run dev
```

---

# 📈 Repository Analytics

<p align="center">

<img src="https://github-readme-stats.vercel.app/api?username=venkatanaveen2078909-rgb&show_icons=true&theme=tokyonight&hide_border=true" />

<img src="https://github-readme-streak-stats.herokuapp.com/?user=venkatanaveen2078909-rgb&theme=tokyonight&hide_border=true" />

</p>

---

# 🔭 Future Enhancements

* Random Forest & XGBoost
* Transformer-based Time-Series Models
* SHAP Explainability
* Real-Time Streaming Pipeline
* Multi-Class Flare Prediction (C/M/X)
* MLOps Deployment Pipeline

---

# 👨‍💻 Author

## Venkata Naveen

🎓 B.Tech CSE | SRM University AP

Passionate about:

* Machine Learning
* Agentic AI
* Backend Engineering
* Scientific Computing
* Space Technology

---

# 🙏 Acknowledgements

* Indian Space Research Organisation (ISRO)
* Aditya-L1 Mission Team
* ISSDC PRADAN Archive

---

<div align="center">

## ⭐ Star this repository if you found it useful!

### 🌞 Predicting Space Weather. Protecting Earth.

</div>
