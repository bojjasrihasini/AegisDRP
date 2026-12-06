# AegisDRP - Digital Risk Protection Prototype
### Social Media & Mobile App Store Impersonation Defense

AegisDRP is an end-to-end Digital Risk Protection (DRP) prototype engineered to protect organizations against brand impersonation, fraudulent social profiles, and rogue mobile apps across public app stores and social platforms.

Detection accuracy and precision are paramount: **official assets defined in the Brand Profile are strictly excluded at Phase 0 and NEVER flagged or scored as threats (0% false positives guaranteed).**

---

## Quickstart & Runnable Entry Points

### 1. Terminal / CLI Runner (Python 3)
The system includes a self-contained, dependency-free Python 3 CLI engine:

```bash
# Run full end-to-end prototype scan on sample dataset
python3 main.py

# Run the automated test suite (all 5 judging constraints)
python3 test_drp.py
# or
python3 main.py --run-tests

# Export audit findings to machine-readable JSON
python3 main.py --json
```

### 2. Interactive Web Command Console (React 19 + TypeScript)
In addition to the CLI, AegisDRP features a high-fidelity Security Operations Center (SOC) web application:
- **Threat Monitor**: Live card and table views, search, severity & platform filters, and deep-dive signal diffs.
- **Exclusion Pipeline**: Visual audit flowchart and interactive sandbox proving official assets bypass threat scoring.
- **Brand Profile Manager**: Configure and validate brand identifiers, logos, handles, and store package IDs.
- **Data Sources Monitor**: Live health and latency tracking with fault injection to test graceful failure live.
- **Architecture & Diagram**: Interactive visual block diagram and Mermaid code generator.
- **Executive Pitch Deck**: 5-slide built-in presentation deck with speaker notes.
- **In-Browser Test Runner**: Run all 9 unit tests with live assertions and execution timers.

---

## Core Deliverables Summary

| Deliverable | Location | Description |
| :--- | :--- | :--- |
| **1. Runnable Prototype** | `main.py` / Web UI | End-to-end prototype covering brand profile setup, social monitoring, and app store monitoring with explainable signals. |
| **2. Architecture Diagram** | `ARCHITECTURE.md` & UI Tab | Complete Mermaid & ASCII diagrams illustrating data sources, Phase 0 exclusion, multi-signal engine, and persistence. |
| **3. Slide Deck / Demo** | `SLIDES.md` & UI Tab | 5-slide presentation deck covering mission, exclusion guarantee, signal models, and benchmark results. |
| **4. Test Suite** | `test_drp.py` | 9 automated unit tests verifying all 5 explicit evaluation constraints. |

---

## The Ironclad Exclusion Guarantee

> **Mandatory Constraint**: Official assets defined in the Brand Profile must NEVER be flagged. Avoiding false positives on legitimate accounts and apps is weighted as heavily as catching real threats.

AegisDRP enforces this via a sequential **Phase 0 Pre-Scoring Exclusion Filter**:

```
[Candidate Ingested]
         │
         ▼
[Phase 0: Exclusion Check] ──► Matches Official Brand Profile?
         │                                 │
         │ NO                              ▼ YES
         │                    ┌─────────────────────────────────┐
         │                    │ SAFE VAULT / EXCLUDED RECORD    │
         │                    │ • Risk Score: 0/100             │
         │                    │ • Threat Signals: 0             │
         │                    │ • False Positives: 0.00%        │
         │                    └─────────────────────────────────┘
         ▼
[Multi-Signal Threat Engine] (Only Unverified Candidates Proceed)
```

1. **Social Profiles**: Case-insensitive, stripped handle comparison against registered official accounts (`@ApexFinancial`).
2. **Mobile Apps**: Exact match on Store Platform (`google_play`, `apple_appstore`) + Package Identifier (`com.apexfin.mobile`) + Authorized Publisher (`Apex Financial Technologies Ltd.`).
3. **Pre-Scoring Interception**: Official candidates are dropped into the safe vault **before any heuristic scoring code is invoked**.

---

## Detection Signals & Algorithms

For unverified candidates, AegisDRP applies an explainable, multi-signal correlation matrix:

### 1. Look-Alike & Typosquatting (Bonus Requirement)
- **Character Swaps & Homoglyphs**: Detects visual leetspeak substitutions (e.g., `'0'` for `'o'`, `'1'`/`'I'` for `'l'`, `'3'` for `'e'`, `'rn'` for `'m'`). Example: `@ApexFinanciaI` with capital `I` instead of lowercase `l`.
- **Spacing & Delimiter Mutations**: Catches punctuation inserts designed to defeat basic keyword filters (e.g. `apex_financial`, `apex-financial`).
- **High-Risk Affixes**: Detects brand name paired with phishing/scam appendages: `support`, `helpdesk`, `care`, `official`, `claim`, `bonus`, `giveaway`, `airdrop`, `wallet`, `apk`.

### 2. Visual Logo Resemblance (Perceptual Hash)
- Calculates 64-bit perceptual visual hashes (`dHash` / `aHash`) and computes Hamming distance:
  $$\text{Similarity} = 1.0 - \left(\frac{\text{HammingDistance}}{64}\right)$$
- Flags identical logo theft ($\ge 95\%$) and cropped/modified marks ($\ge 85\%$).

### 3. Rogue Publisher & Developer Discrepancy (App Stores)
- Compares app publisher against authorized brand developer.
- If candidate app title contains brand name or has high sequence similarity ($\ge 70\%$), but developer is unauthorized (e.g. `Apex FastFin Dev Studio Ltd.`), high-confidence `UNAUTHORIZED_PUBLISHER` signal is raised.
- Detects Package Identifier namespace squatting (e.g. `com.apexfin.security.update`).

### 4. Scam Intent & Calls-to-Action
- Scans bio/description for high-risk solicitations: "claim bonus", "send DM for support", "unreleased apk", "unlock account", "WhatsApp/Telegram contact".
- Detects false official endorsement claims ("Official customer care desk").

### 5. Composite Scoring Formula
$$\text{RawScore} = \frac{\sum (\text{Score}_i \times \text{Weight}_i)}{\sum \text{Weight}_i} \times 100$$
$$\text{CompositeScore} = \min(100, \text{RawScore} + \text{SynergyBoost})$$

- **Critical ($\ge 80$)**: Immediate abuse takedown notice generated.
- **High ($65 - 79$)**: Escalate for takedown.
- **Medium ($45 - 64$)**: Monitored for updates.
- **Low ($< 45$)**: Benign / Unrelated.

---

## Data Sources Catalog

| Source Name | Platform Type | Extraction Method | Failure Mode Handled |
| :--- | :--- | :--- | :--- |
| **X / Twitter Public Stream** | Social Media | API v2 Recent Search & Profile Crawl | Operational (182ms) |
| **Instagram Graph Ingestion** | Social Media | Business Discovery & Tag Graph | Operational (245ms) |
| **Google Play Store Crawler** | App Store | Store Search Endpoint / Manifest Scrape | Operational (310ms) |
| **Apple App Store RSS Feed** | App Store | iTunes Search & Enterprise Feeds | Operational (195ms) |
| **TikTok Public Graph API** | Social Media | Search User API | **HTTP 429 Rate Limit (Gracefully Skipped)** |
| **Threads API Public Feed** | Social Media | Real-time Feed Polling | **HTTP 503 Outage (Gracefully Skipped)** |

### Graceful Failure Architecture
If an external endpoint is rate-limited or unavailable, the ingestion broker:
1. Catches the exception or error response code.
2. Records an `UNAVAILABLE` entry with detailed error telemetry.
3. Allows all remaining sources to process without interruption.

---

## Automated Test Suite Verification

Run `python3 test_drp.py` to verify all five core constraints:

```text
Ran 9 tests in 0.006s
OK
```

1. `test_official_social_account_is_never_flagged`: Validates `@ApexFinancial` is marked `EXCLUDED` with Score `0/100` and `0` signals.
2. `test_official_mobile_app_is_never_flagged`: Validates `com.apexfin.mobile` by `Apex Financial Technologies Ltd.` is marked `EXCLUDED`.
3. `test_clear_impersonator_is_flagged`: Validates `@ApexFinanciaI` and fake customer care accounts are flagged `CRITICAL` (Score 100).
4. `test_unauthorized_publisher_app_is_flagged`: Validates fake Google Play wallet app triggers `UNAUTHORIZED_PUBLISHER`.
5. `test_lookalike_character_swap_is_caught`: Validates `@Ap3xFinancial` (3 for e) is caught.
6. `test_lookalike_added_words_is_caught`: Validates `@ApexFinancialSupport` is caught with `HIGH_RISK_AFFIX_KEYWORD`.
7. `test_lookalike_spacing_and_delimiters_is_caught`: Validates `@apex_financial` is caught with `SPACING_PUNCTUATION_MUTATION`.
8. `test_unrelated_names_are_not_flagged`: Validates benign names (`Pacific Mountain Trail Guide`, `Sunrise Weather Radar`) receive `LOW` (Score `0/100`).
9. `test_unavailable_source_fails_gracefully`: Validates pipeline logs `HTTP 429` and `HTTP 503` failures and continues cleanly.

---

## Codebase Structure

```
├── drp_engine.py           # Core Python detection engine & algorithms
├── sample_data.py          # Sample brand profile & cross-platform datasets
├── main.py                 # Single runnable CLI prototype entry point
├── test_drp.py             # Automated test suite (9 test cases)
├── ARCHITECTURE.md         # Full architectural documentation & diagrams
├── SLIDES.md               # 5-slide pitch deck for judges
├── detection_report.json   # Exported sample scan findings
├── src/
│   ├── engine/drpEngine.ts # Web client-side engine (parity with Python)
│   ├── data/defaultDatasets.ts
│   ├── components/         # SOC views, Exclusion Visualizer, Slide Deck, Test Runner
│   └── App.tsx             # Root application
└── package.json
```
