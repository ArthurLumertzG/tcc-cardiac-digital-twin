# Cardiac Digital Twin

**An LSTM autoencoder for early detection of cardiovascular anomalies, with per-patient personalization via FiLM embeddings — backpropagation implemented entirely from scratch in Java. No TensorFlow, no PyTorch, no ML libraries.**

> Instead of comparing you against the population average, this system learns *your own* cardiovascular baseline and detects when your pattern drifts away from what is normal **for you** — before it becomes an emergency.

<p align="center">
  <img src="docs/architecture.svg" alt="Cardiac Digital Twin architecture: LSTM autoencoder with FiLM per-patient embeddings" width="820">
</p>

![Status](https://img.shields.io/badge/status-in%20active%20development-orange)
![Java](https://img.shields.io/badge/Java-21-blue)
![Build](https://img.shields.io/badge/build-Maven-green)
![ML libraries](https://img.shields.io/badge/ML%20libraries-zero-red)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## Why this project exists

A close family member developed **infective endocarditis**. The physiological deterioration that precedes acute cardiac events was there — but nobody caught it early enough. This system is my attempt to build the thing that was missing: something that quietly listens to a heart's rhythm and speaks up *before* the crisis, not after.

It does **not** diagnose. It does **not** replace a cardiologist. It watches one person's baseline and, if the pattern shifts significantly, it says: *"your rhythm over the last few days looks different from what's normal for you — consider seeing your doctor."*

This is my undergraduate thesis (TCC) in Computer Science at UNESC, built over 12–16 months.

---

## Why from scratch?

Implementing an LSTM autoencoder without any ML library is deliberately the hard way. The goal is **not** to compete with PyTorch — it's to prove and demonstrate a first-principles understanding of the mathematics that most practitioners only ever `import`:

- Every gate of the LSTM cell, forward and backward (BPTT), derived by hand.
- Every gradient verified numerically — see [Gradient checking](#correctness-gradient-checking) below.
- The full FiLM conditioning mechanism (`h' = γ ⊙ h + β`) implemented and differentiated manually.

If a layer's analytic gradient doesn't match its numerical gradient to within `1e-7`, it is not considered done. That rule is non-negotiable in this repo.

---

## The core idea: personalization via FiLM embeddings

Most anomaly-detection systems flag you when you deviate from a *population* threshold. The problem: a resting heart rate that's alarming for one person is perfectly normal for another. This project takes a different route.

- A shared network (`θ`) is pretrained **once** on the population and then **frozen forever**.
- Each patient is represented by a small vector `e_p ∈ ℝ¹²` — twelve numbers that "are" their heart.
- That embedding modulates the LSTM's internal activations through **FiLM (Feature-wise Linear Modulation)**: `h_t' = γ ⊙ h_t + β`, where `(γ, β)` are produced from `e_p`.
- Enrolling a brand-new patient means fitting only those 12 numbers against ~14–30 days of their baseline — converging in seconds, because the gradients of an already-trained network guide them.

Because `θ` never changes during enrollment, **catastrophic forgetting is structurally impossible**, not merely mitigated.

### Architecture

```
                ┌─────────────────────┐
                │  Patient Embedding   │
                │   e_p ∈ ℝ¹²          │  ← 12 numbers unique to this patient
                └──────────┬───────────┘
                           │
                ┌──────────▼───────────┐
                │    FiLM Dense Layer   │  ← part of θ (shared, frozen at enrollment)
                │   e_p → (γ, β)        │
                └──────────┬───────────┘
                           │
 x (30 days × 3 signals)
   → [LSTM Encoder] → h_t ──⊙γ,+β──→ h_t' → [Dense → latent z ∈ ℝ⁸]
                                                     │
                        [Dense ← z] → [LSTM Decoder] → x̂ (30 days reconstructed)

 Anomaly score = MSE(x, x̂)
 If score > personal_threshold → ALERT
```

Input signals per patient: **heart rate**, **systolic BP**, **diastolic BP**, shaped as a `[30 days × 3 signals]` sliding window.

---

## Correctness: gradient checking

Every trainable layer ships with a numerical gradient-checking test as its acceptance criterion. This is the formal proof that the hand-derived backward pass is correct.

<!-- TODO: once tests exist, paste a real table here, e.g.:

| Layer          | max |analytic − numerical| | Status |
|----------------|------------------------------|--------|
| LSTMCell       | 3.1e-9                       | PASS   |
| FiLMLayer      | 6.7e-9                       | PASS   |
| Dense          | 1.2e-9                       | PASS   |
-->

---

## Dataset

**MIMIC-III Clinical Database** (MIT) — 40,000+ ICU admissions, 8M+ vital-sign events, publicly available under a Data Use Agreement at [mimic.mit.edu](https://mimic.mit.edu). It contains real patients with known cardiac events, which enables controlled evaluation.

A small synthetic sample (`sample_patient_data.csv`) is used for early development so the pipeline can run before MIMIC-III access is granted.

---

## Tech stack

| Component | Choice |
|---|---|
| Language | Java 21 |
| Build | Maven |
| Testing | JUnit 5 (including mandatory gradient checking) |
| ML libraries | **None** — this is the point |
| Optimizer | SGD with momentum |
| Loss | MSE (reconstruction error) |
| Weight init | Xavier |
| Metrics | AUC-ROC, F1, sensitivity, specificity, confusion matrix |

---

## The central experiment

On a **patient never seen during pretraining**, compare:

| Condition | Model | Threshold |
|---|---|---|
| Level 0 | Generic (no embedding) | Population |
| Level 1 | Generic (no embedding) | Individual |
| Level 3 | Personalized embedding | Individual |

The thesis question: does the personalized embedding (Level 3) consistently win on sensitivity and specificity? If so, that's a real, defensible experimental result.

---

## Roadmap

This is a long-term thesis project. Progress is tracked openly.

- [ ] **Phase A — Foundation & population model** (months 1–8): linear algebra + backprop primitives, `LSTMCell` (forward/backward + gradient check), autoencoder, MIMIC-III loader, first training run, population-threshold anomaly detection.
- [ ] **Phase B — Personalization** (months 9–12): `FiLMLayer`, patient embedding table, joint trainer, new-patient enrollment, Level 0 vs Level 3 comparative experiment.
- [ ] **Phase C — Documentation & defense** (months 13–16): full write-up, final results, v1.0.0 release.

See the project structure under `src/main/java/br/com/arthurdigitalcardio/`.

---

## Building & running

> The project is in active development; commands below reflect the intended interface and will be filled in as phases land.

```bash
mvn compile          # build
mvn test             # run unit tests, including gradient checking
# mvn exec:java -Dexec.mainClass="br.com.arthurdigitalcardio.main.Train"
```

---

## About the author

**Arthur Lumertz Guimarães** — Computer Science student at UNESC (Brazil), building toward remote international ML/backend engineering roles. I also run a production SaaS (an ERP for woodworking shops).

I'm documenting this build publicly — including the bugs — as a technical series.

- LinkedIn: https://www.linkedin.com/in/arthur-lumertz-guimaraes-169220341/
- Contact: arthurlugui@gmail.com

---

## License

MIT — see [LICENSE](LICENSE).

*This is a research and educational project. It is not a medical device and must not be used for diagnosis or treatment decisions.*
