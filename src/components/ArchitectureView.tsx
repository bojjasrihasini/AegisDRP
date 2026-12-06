import React, { useState } from 'react';
import {
  Workflow,
  Copy,
  Check,
  ShieldCheck,
  Database,
  Radio,
  Sliders,
  Scale,
  FileCheck,
  AlertTriangle,
} from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  const [copiedMermaid, setCopiedMermaid] = useState(false);

  const mermaidCode = `graph TD
    subgraph DataSources["1. Multi-Channel Data Ingestion"]
        DS1["X / Twitter Public Stream"]
        DS2["Instagram Graph Ingestion"]
        DS3["Google Play Store Crawler"]
        DS4["Apple App Store RSS Feed"]
        DS5["TikTok Graph API (429 Rate Limit)"]
        DS6["Threads Public Feed (503 Outage)"]
    end

    subgraph ResilientIngest["2. Graceful Ingestion Broker"]
        G1{"Health Check & Timeout Handler"}
        G1 -->|Operational| Norm["Candidate Normalizer<br/>(Lowercase, Strip Delimiters, Punctuation)"]
        G1 -->|Unavailable| LogDegrade["Degraded Source Telemetry<br/>(Log Error & Continue Pipeline)"]
    end

    DS1 --> G1
    DS2 --> G1
    DS3 --> G1
    DS4 --> G1
    DS5 --> G1
    DS6 --> G1

    subgraph Phase0["3. PHASE 0: Pre-Scoring Exclusion Filter (MANDATORY)"]
        BP[("Brand Profile Reference<br/>Official Handles & Store IDs")]
        MatchCheck{"Matches Official Asset?"}
        BP -.-> MatchCheck
        Norm --> MatchCheck
        MatchCheck -->|YES: Exact Match| ExcludedSafe["OFFICIAL ASSET SAFEGUARD<br/>• Risk Score: 0/100<br/>• Signals Fired: 0<br/>• ZERO False Positives"]
    end

    subgraph MultiSignal["4. Multi-Signal Threat Analyzers (Unverified Candidates Only)"]
        MatchCheck -->|NO: Unverified| Analyzers["Signal Analysis Broker"]
        
        Analyzers --> S1["Look-alike Analyzer<br/>• Homoglyphs ('0'/'o', '1'/'l', 'Ap3x')<br/>• Spacing & Delimiters ('_','-')<br/>• High-Risk Affixes ('support','claim')"]
        Analyzers --> S2["Visual Perceptual Hash Analyzer<br/>• 64-bit dHash / aHash<br/>• Hamming Distance Metric"]
        Analyzers --> S3["Publisher Discrepancy Analyzer<br/>• Authorized vs Rogue Developer<br/>• Package ID Squatting"]
        Analyzers --> S4["Bio & Scam Intent Analyzer<br/>• Phishing CTA ('claim bonus', 'DM')<br/>• False Official Endorsement Claim"]
    end

    subgraph Scoring["5. Composite Risk & Confidence Engine"]
        S1 --> Composite["Weighted Scoring & Synergy Boost<br/>Risk = min(100, Σ(Weight * Score) + Synergy)"]
        S2 --> Composite
        S3 --> Composite
        S4 --> Composite
        
        Composite --> Triage{"Risk Threshold"}
        Triage -->|Score >= 80| Critical["CRITICAL: Immediate Abuse Takedown"]
        Triage -->|65 <= Score < 80| High["HIGH: Escalate Infringement"]
        Triage -->|45 <= Score < 65| Medium["MEDIUM: Queue for Periodic Monitoring"]
        Triage -->|Score < 45| Low["LOW / BENIGN: No Threat Action"]
    end

    subgraph Persistence["6. Persistent Store & Takedown Ops"]
        Critical --> Store[("Persistent Audit Store<br/>SQLite / JSON Audit Log")]
        High --> Store
        Medium --> Store
        Low --> Store
        ExcludedSafe --> Store
        
        Critical --> Takedown["One-Click DMCA & Platform Abuse Notice"]
        Store --> Export["JSON / CSV Export Center"]
    end

    classDef guardrail fill:#064e3b,stroke:#10b981,stroke-width:2px,color:#ecfdf5;
    classDef danger fill:#4c0519,stroke:#f43f5e,stroke-width:2px,color:#fff1f2;
    classDef warning fill:#451a03,stroke:#f59e0b,stroke-width:1.5px,color:#fffbeb;
    classDef normal fill:#18181b,stroke:#3f3f46,stroke-width:1px,color:#e4e4e7;
    
    class ExcludedSafe guardrail;
    class Critical danger;
    class High warning;
    class Phase0,MatchCheck guardrail;`;

  const handleCopyMermaid = () => {
    navigator.clipboard.writeText(mermaidCode);
    setCopiedMermaid(true);
    setTimeout(() => setCopiedMermaid(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <Workflow className="w-5 h-5 text-amber-400" />
              System Architecture &amp; Data Flow Diagram
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Complete architectural blueprint showing resilient data ingestion, Phase 0 pre-filter exclusion, multi-signal threat algorithms, and storage.
            </p>
          </div>

          <button
            onClick={handleCopyMermaid}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 rounded text-xs font-mono transition-colors"
          >
            {copiedMermaid ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedMermaid ? 'Copied Mermaid Code!' : 'Copy Mermaid Syntax'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Visual Block Flowchart */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 space-y-6">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">
          Interactive Architecture Flow
        </h3>

        {/* Level 1: Ingestion */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-blue-400" />
            <span>Layer 1: Resilient Multi-Source Ingestion</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { name: 'X / Twitter Stream', status: 'Operational', color: 'text-emerald-400' },
              { name: 'Instagram Graph', status: 'Operational', color: 'text-emerald-400' },
              { name: 'Google Play Store', status: 'Operational', color: 'text-emerald-400' },
              { name: 'Apple App Store', status: 'Operational', color: 'text-emerald-400' },
              { name: 'TikTok Graph API', status: 'HTTP 429 Graceful Skip', color: 'text-amber-400' },
              { name: 'Threads API Feed', status: 'HTTP 503 Graceful Skip', color: 'text-amber-400' },
            ].map((s) => (
              <div key={s.name} className="bg-zinc-900/80 border border-zinc-800 p-2.5 rounded text-xs font-mono">
                <div className="text-zinc-200 font-semibold truncate">{s.name}</div>
                <div className={`text-[10px] ${s.color} truncate`}>{s.status}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Downward Connector Arrow */}
        <div className="flex justify-center text-zinc-600">
          <div className="w-0.5 h-6 bg-zinc-800 relative">
            <div className="absolute -bottom-1 -left-1 text-[10px] text-zinc-500">▼</div>
          </div>
        </div>

        {/* Level 2: PHASE 0 EXCLUSION (HIGHLIGHTED) */}
        <div className="bg-emerald-950/20 border-2 border-emerald-500/70 rounded-xl p-5 relative shadow-lg shadow-emerald-950/40">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded bg-emerald-500 text-zinc-950 font-bold font-mono text-[10px] uppercase">
                  MANDATORY GUARDRAIL
                </span>
                <h4 className="text-sm font-bold text-white">Layer 2: Phase 0 Pre-Scoring Exclusion Filter</h4>
              </div>
              <p className="text-xs text-zinc-300 max-w-2xl leading-relaxed">
                Candidate identifiers (handle, package ID, authorized publisher) are compared directly against the Brand Profile reference.
                <strong> Official assets are intercepted here and immediately marked EXCLUDED (0 risk, 0 score).</strong> They are never passed to heuristic scoring.
              </p>
            </div>

            <div className="bg-zinc-950 border border-emerald-800/80 p-3 rounded-lg font-mono text-xs text-right min-w-[200px]">
              <div className="text-zinc-500 text-[10px] uppercase">False Positive Rate</div>
              <div className="text-emerald-400 font-bold text-base">0.00% Guaranteed</div>
            </div>
          </div>
        </div>

        {/* Downward Connector Arrow (Unverified Path) */}
        <div className="flex justify-center text-zinc-600">
          <div className="text-xs font-mono text-zinc-500 bg-zinc-900 px-3 py-1 rounded border border-zinc-800">
            Only non-official candidates proceed to threat analyzers ↓
          </div>
        </div>

        {/* Level 3: Multi-Signal Analyzers */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>Layer 3: Explainable Multi-Signal Analyzers</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-zinc-900/80 border border-zinc-800 p-3.5 rounded-lg text-xs space-y-1.5">
              <div className="font-bold text-zinc-200">1. Look-alike Analyzer</div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Homoglyphs &amp; leetspeak (0/o, 1/l, Ap3x), spacing &amp; delimiter mutations, and high-risk affix keywords (support, claim, official).
              </p>
              <div className="text-[10px] font-mono text-amber-400">Weight: 0.85 - 0.90</div>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 p-3.5 rounded-lg text-xs space-y-1.5">
              <div className="font-bold text-zinc-200">2. Visual Logo Resemblance</div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                64-bit dHash / aHash perceptual similarity calculation. Detects stolen or slightly altered official logos.
              </p>
              <div className="text-[10px] font-mono text-rose-400">Weight: 0.85 - 0.95</div>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 p-3.5 rounded-lg text-xs space-y-1.5">
              <div className="font-bold text-zinc-200">3. Publisher Mismatch</div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Cross-references app developer name with official brand publisher. Catches rogue publishers in Google Play &amp; App Store.
              </p>
              <div className="text-[10px] font-mono text-rose-400">Weight: 0.90</div>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 p-3.5 rounded-lg text-xs space-y-1.5">
              <div className="font-bold text-zinc-200">4. Scam Intent &amp; CTA</div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Parses bio text for fraudulent claims ("Official customer care", "Claim bonus 500 USD", unverified APK links).
              </p>
              <div className="text-[10px] font-mono text-amber-400">Weight: 0.85</div>
            </div>
          </div>
        </div>

        {/* Downward Connector Arrow */}
        <div className="flex justify-center text-zinc-600">
          <div className="w-0.5 h-6 bg-zinc-800 relative">
            <div className="absolute -bottom-1 -left-1 text-[10px] text-zinc-500">▼</div>
          </div>
        </div>

        {/* Level 4: Scoring & Storage */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-900/80 border border-zinc-800 p-4 rounded-lg space-y-2 text-xs">
            <div className="font-bold text-zinc-200 flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              <span>Layer 4: Composite Scoring &amp; Thresholding</span>
            </div>
            <div className="font-mono text-[11px] bg-zinc-950 p-2.5 rounded text-zinc-300 border border-zinc-800">
              Score = min(100, Σ(Weight_i × Score_i) + SynergyBoost)
            </div>
            <p className="text-[11px] text-zinc-400">
              Synergy boost triggers when multiple independent indicators fire (e.g. Look-alike name + unauthorized publisher + identical logo).
            </p>
          </div>

          <div className="bg-zinc-900/80 border border-zinc-800 p-4 rounded-lg space-y-2 text-xs">
            <div className="font-bold text-zinc-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Layer 5: Persistence &amp; Takedown Dispatch</span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Results stored in persistent JSON audit log and SQLite store. Detections exceeding Critical threshold generate automated DMCA / Platform Abuse packages.
            </p>
            <div className="text-[10px] font-mono text-zinc-500">
              Supported Formats: detection_report.json, SQLite tables, CSV audit
            </div>
          </div>
        </div>
      </div>

      {/* Mermaid Code Inspector */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
            Mermaid Diagram Specification
          </h3>
          <span className="text-[11px] font-mono text-zinc-500">Renderable in GitHub &amp; Mermaid Live</span>
        </div>
        <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 font-mono text-[11px] text-zinc-300 overflow-x-auto max-h-[250px]">
          {mermaidCode}
        </pre>
      </div>
    </div>
  );
};
