# AegisDRP - Architecture & Threat Detection Specification

## 1. System Architecture Overview

AegisDRP operates on a sequential pipeline designed for high precision and zero false-positives on authentic brand assets.

```
+-----------------------------------------------------------------------------------+
|                        1. MULTI-CHANNEL DATA SOURCES                              |
|  [X / Twitter]  [Instagram]  [Google Play]  [Apple App Store]  [TikTok] [Threads] |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
|                        2. RESILIENT INGESTION BROKER                              |
|           Health Check / Rate Limit Interceptor -> Graceful Bypass                |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
|                 3. PHASE 0: PRE-SCORING EXCLUSION FILTER (MANDATORY)              |
|        Does candidate match Official Brand Profile Handles or Store IDs?          |
+-----------------------------------------------------------------------------------+
              |                                                    |
          [YES: Match]                                         [NO: Unverified]
              v                                                    v
+-----------------------------+                  +----------------------------------+
| SAFE ASSET VAULT            |                  | 4. MULTI-SIGNAL THREAT ANALYZERS |
| • Risk Score: 0/100         |                  | • Look-alike / Homoglyph Engine  |
| • Threat Signals: 0         |                  | • Perceptual Visual Hash (dHash) |
| • False Positive: 0.00%     |                  | • Unauthorized App Publisher     |
+-----------------------------+                  | • Phishing Affixes & Scams       |
                                                 +----------------------------------+
                                                                   |
                                                                   v
                                                 +----------------------------------+
                                                 | 5. COMPOSITE SCORING & TRIAGE    |
                                                 | • Critical: Immediate Takedown   |
                                                 | • High: Escalate Infringement    |
                                                 | • Low: Benign Unrelated Asset    |
                                                 +----------------------------------+
                                                                   |
                                                                   v
                                                 +----------------------------------+
                                                 | 6. PERSISTENT STORAGE & REPORTS  |
                                                 | SQLite / JSON / DMCA Notices     |
                                                 +----------------------------------+
```

---

## 2. Mermaid Architecture Diagram

```mermaid
graph TD
    subgraph Ingestion["1. Multi-Source Ingestion Layer"]
        S1["X / Twitter Public Stream"]
        S2["Instagram Graph Ingestion"]
        S3["Google Play Store Crawler"]
        S4["Apple App Store RSS Feed"]
        S5["TikTok Public Graph API (HTTP 429)"]
        S6["Threads Public Feed (HTTP 503)"]
    end

    subgraph Broker["2. Resilient Ingestion Broker"]
        B1{"Status Check"}
        B1 -->|OK| Norm["Candidate Normalizer<br/>Lowercase, Strip @ and Punctuation"]
        B1 -->|Unavailable| Skip["Graceful Degradation Logger<br/>Log Fault & Continue Scan"]
    end

    S1 --> B1
    S2 --> B1
    S3 --> B1
    S4 --> B1
    S5 --> B1
    S6 --> B1

    subgraph Exclusion["3. Phase 0 Exclusion Pre-Filter (MANDATORY)"]
        Profile[("Brand Profile Reference<br/>Official Handles & App IDs")]
        Gate{"Matches Official Asset?"}
        Profile -.-> Gate
        Norm --> Gate
        Gate -->|YES: Exact Match| Whitelist["SAFE VAULT / EXCLUDED<br/>• Score: 0/100<br/>• Signals: 0<br/>• Zero False Positives"]
    end

    subgraph ThreatEngine["4. Multi-Signal Threat Engine (Unverified Candidates Only)"]
        Gate -->|NO: Unverified| Analyzers["Signal Broker"]
        Analyzers --> M1["Look-alike Analyzer<br/>• Homoglyphs ('0'/'o', '1'/'l', 'Ap3x')<br/>• Spacing Mutations ('_','-')<br/>• High-Risk Affixes ('support','claim')"]
        Analyzers --> M2["Visual Logo Perceptual Hash<br/>• 64-bit dHash / aHash<br/>• Hamming Distance Metric"]
        Analyzers --> M3["App Store Publisher Verification<br/>• Authorized vs Rogue Developer<br/>• Package ID Namespace Squatting"]
        Analyzers --> M4["Scam Intent & Metadata Analyzer<br/>• Phishing CTAs ('claim bonus', 'DM')<br/>• False Official Endorsement Claims"]
    end

    subgraph Scoring["5. Composite Scoring & Triage"]
        M1 --> Agg["Weighted Aggregator & Synergy Boost"]
        M2 --> Agg
        M3 --> Agg
        M4 --> Agg
        Agg --> Triage{"Risk Threshold"}
        Triage -->|Score >= 80| Crit["CRITICAL: Immediate Abuse Takedown"]
        Triage -->|65 <= Score < 80| High["HIGH: Escalate Infringement"]
        Triage -->|45 <= Score < 65| Med["MEDIUM: Queue Periodic Audit"]
        Triage -->|Score < 45| Low["LOW / BENIGN: No Action"]
    end

    subgraph Persistence["6. Persistent Store & Takedown Ops"]
        Crit --> Store[("Persistent Store<br/>SQLite / JSON Audit Log")]
        High --> Store
        Med --> Store
        Low --> Store
        Whitelist --> Store
        Crit --> Takedown["One-Click DMCA Takedown Package"]
    end

    classDef safe fill:#064e3b,stroke:#10b981,stroke-width:2px,color:#ecfdf5;
    classDef danger fill:#4c0519,stroke:#f43f5e,stroke-width:2px,color:#fff1f2;
    classDef warn fill:#451a03,stroke:#f59e0b,stroke-width:1.5px,color:#fffbeb;

    class Whitelist,Exclusion,Gate safe;
    class Crit danger;
    class High warn;
```

---

## 3. Mathematical Models & Signal Weights

### A. Look-alike & Homoglyphs
- **Homoglyph Translation**: Mappings convert visual impostors to canonical Latin characters:
  $$\{ '0' \to 'o', '1' \to 'l', 'i' \to 'l', 'v' \to 'u', 'rn' \to 'm', '3' \to 'e', '@' \to 'a' \}$$
- **Levenshtein Distance Ratio**:
  $$\text{Ratio}(s_1, s_2) = \frac{\max(|s_1|, |s_2|) - \text{LevenshteinCost}}{\max(|s_1|, |s_2|)}$$

### B. Logo Perceptual Resemblance
- Calculates Hamming distance $H(h_1, h_2)$ across 64-bit dHash strings:
  $$\text{Similarity} = \max\left(0.0, 1.0 - \frac{H(h_1, h_2)}{64}\right)$$
- If identical: Confidence $1.0$, Weight $0.95$.
- If $\ge 0.85$: Confidence $\text{Similarity}$, Weight $0.85$.

### C. Publisher & Package Discrepancy
- Checks app developer against registered authorized brand publisher.
- If brand name is contained or title similarity $\ge 0.70$, but developer name differs:
  $$\text{Signal} = \text{UNAUTHORIZED\_PUBLISHER} \quad (\text{Confidence: } 0.95, \text{ Weight: } 0.90)$$

---

## 4. Storage Architecture

All scan results, Brand Profiles, and audit logs are stored in structured JSON (`detection_report.json`) with relational SQLite compatibility:

- **Table: `brand_profiles`**: `id`, `brand_name`, `official_logo_url`, `logo_hash`, `created_at`
- **Table: `official_assets`**: `profile_id`, `asset_type`, `platform`, `identifier`, `publisher`, `verified`
- **Table: `scan_detections`**: `candidate_id`, `platform`, `is_official_excluded`, `risk_level`, `composite_risk_score`, `target_asset`, `takedown_status`
- **Table: `detection_signals`**: `detection_id`, `signal_code`, `label`, `score`, `weight`, `description`
