import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  Play,
  RotateCcw,
  Check,
  X,
} from 'lucide-react';
import { BrandProfile, CandidateAsset } from '../types';
import { isCandidateOfficialAsset, analyzeCandidate } from '../engine/drpEngine';

interface ExclusionPipelineViewProps {
  brand: BrandProfile;
}

export const ExclusionPipelineView: React.FC<ExclusionPipelineViewProps> = ({ brand }) => {
  // Interactive Sandbox state
  const [testType, setTestType] = useState<'social' | 'app'>('social');
  const [testPlatform, setTestPlatform] = useState<string>('twitter');
  const [testIdentifier, setTestIdentifier] = useState<string>('@ApexFinancial');
  const [testPublisher, setTestPublisher] = useState<string>('Apex Financial Technologies Ltd.');
  const [simulationResult, setSimulationResult] = useState<any>(null);

  const handleRunSimulation = () => {
    const candidate: CandidateAsset = {
      id: 'sim-asset',
      asset_type: testType === 'social' ? 'social_account' : 'mobile_app',
      platform: testPlatform as any,
      name: testIdentifier.replace(/[@._]/g, ' '),
      identifier: testIdentifier,
      publisher: testType === 'app' ? testPublisher : undefined,
      url: 'https://example.com/test',
      source_name: 'Interactive Test Sandbox',
    };

    const res = analyzeCandidate(candidate, brand);
    setSimulationResult(res);
  };

  return (
    <div className="space-y-8">
      {/* Executive Overview Banner */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-zinc-950 to-zinc-950 border border-emerald-800/60 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </span>
              <h2 className="text-lg font-bold text-zinc-100 tracking-tight">
                Phase 0: Pre-Scoring Exclusion Pipeline Guarantee
              </h2>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              In AegisDRP, official brand assets are never subjected to threat scoring or heuristic risk engines.
              An immutable <strong className="text-emerald-400">Phase 0 Exclusion Pre-Filter</strong> executes prior to any algorithm,
              guaranteeing <span className="underline decoration-emerald-500 font-semibold text-white">0% false-positive risk</span> on legitimate accounts and official apps.
            </p>
          </div>

          <div className="bg-zinc-900/90 border border-zinc-800 rounded-lg p-4 font-mono text-xs space-y-2 min-w-[260px]">
            <div className="text-zinc-500 uppercase tracking-wider text-[10px]">Guardrail SLA</div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Official False Positives:</span>
              <span className="text-emerald-400 font-bold">0.000% (Guaranteed)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Interception Point:</span>
              <span className="text-amber-400 font-semibold">Phase 0 (Pre-Scoring)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Threat Signals Computed:</span>
              <span className="text-zinc-200">0 for Official Assets</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Visual Architecture Pipeline Flow */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 font-mono">
          Sequential Execution Flow
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
          {/* Step 1: Ingestion */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-4 relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-zinc-500">STAGE 1</span>
                <span className="text-xs font-mono text-amber-400">PUBLIC INGEST</span>
              </div>
              <h4 className="text-sm font-semibold text-zinc-200 mb-1">Candidate Ingestion</h4>
              <p className="text-xs text-zinc-400">
                Crawls public social streams (X, Instagram) &amp; App Stores (Google Play, Apple App Store).
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 text-[11px] font-mono text-zinc-500">
              Payload: Handle, Package ID, Publisher, Icon
            </div>
          </div>

          {/* Step 2: Phase 0 Exclusion (THE CRITICAL STAGE) */}
          <div className="bg-emerald-950/30 border-2 border-emerald-500/80 rounded-lg p-4 relative flex flex-col justify-between shadow-lg shadow-emerald-950/30">
            <div className="absolute -top-3 left-3 bg-emerald-500 text-zinc-950 font-bold text-[10px] uppercase font-mono px-2 py-0.5 rounded shadow">
              MANDATORY CONSTRAINT
            </div>
            <div>
              <div className="flex items-center justify-between mb-2 mt-1">
                <span className="text-[10px] font-mono text-emerald-400 font-bold">PHASE 0</span>
                <Lock className="w-4 h-4 text-emerald-400" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">Official Asset Exclusion Check</h4>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Normalized comparison against Brand Profile official handles and store IDs.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-emerald-800/40 text-[11px] font-mono text-emerald-300">
              Matches Official Asset?
              <div className="flex items-center gap-2 mt-1">
                <span className="text-emerald-400 font-bold">→ YES:</span>
                <span className="text-zinc-300">DROP TO SAFE VAULT</span>
              </div>
            </div>
          </div>

          {/* Step 3: Heuristic & Signal Analysis */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-4 relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-zinc-500">STAGE 3 (UNVERIFIED ONLY)</span>
                <span className="text-xs font-mono text-zinc-400">ANALYZERS</span>
              </div>
              <h4 className="text-sm font-semibold text-zinc-200 mb-1">Multi-Signal Threat Engine</h4>
              <p className="text-xs text-zinc-400">
                Only runs on non-official candidates. Computes:
              </p>
              <ul className="text-[11px] text-zinc-400 list-disc list-inside mt-2 space-y-0.5">
                <li>Homoglyph / Char swaps</li>
                <li>Logo visual hash similarity</li>
                <li>Publisher / Dev mismatch</li>
                <li>Phishing CTA keywords</li>
              </ul>
            </div>
          </div>

          {/* Step 4: Final Triage */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-4 relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-zinc-500">STAGE 4</span>
                <span className="text-xs font-mono text-zinc-400">OUTPUT</span>
              </div>
              <h4 className="text-sm font-semibold text-zinc-200 mb-1">Risk Triage &amp; Takedown</h4>
              <p className="text-xs text-zinc-400">
                Calculates composite score (0-100). Low risk unflagged, Critical threats queued for takedown.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 text-[11px] font-mono text-zinc-500">
              Output: Audit Trail, DMCA Notice
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Sandbox: Test Any Candidate Asset Live */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="text-sm font-bold text-zinc-100 mb-1 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Interactive Exclusion Verification Sandbox
          </h3>
          <p className="text-xs text-zinc-400">
            Test candidate inputs in real time. Notice how official assets are intercepted at Phase 0 with zero threat signals, while variations and malicious assets proceed to threat analysis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-zinc-950 p-4 rounded-lg border border-zinc-800">
          <div>
            <label className="block text-xs font-mono text-zinc-400 mb-1">Asset Category</label>
            <select
              value={testType}
              onChange={(e) => {
                const val = e.target.value as 'social' | 'app';
                setTestType(val);
                if (val === 'social') {
                  setTestPlatform('twitter');
                  setTestIdentifier('@ApexFinancial');
                } else {
                  setTestPlatform('google_play');
                  setTestIdentifier('com.apexfin.mobile');
                }
              }}
              className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-200"
            >
              <option value="social">Social Media Profile</option>
              <option value="app">Mobile Application</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-zinc-400 mb-1">Platform</label>
            <select
              value={testPlatform}
              onChange={(e) => setTestPlatform(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-200"
            >
              {testType === 'social' ? (
                <>
                  <option value="twitter">X / Twitter</option>
                  <option value="instagram">Instagram</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="youtube">YouTube</option>
                </>
              ) : (
                <>
                  <option value="google_play">Google Play Store</option>
                  <option value="apple_appstore">Apple App Store</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-zinc-400 mb-1">
              {testType === 'social' ? 'Handle (@name)' : 'Package / Bundle ID'}
            </label>
            <input
              type="text"
              value={testIdentifier}
              onChange={(e) => setTestIdentifier(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-200 font-mono"
            />
          </div>

          <div>
            <button
              onClick={handleRunSimulation}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold text-xs rounded transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Simulate Phase 0</span>
            </button>
          </div>
        </div>

        {/* Quick Preset Buttons */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="text-zinc-500">Presets to test:</span>
          <button
            onClick={() => {
              setTestType('social');
              setTestPlatform('twitter');
              setTestIdentifier('@ApexFinancial');
            }}
            className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-emerald-900/60 rounded"
          >
            [Official] @ApexFinancial (Twitter)
          </button>
          <button
            onClick={() => {
              setTestType('social');
              setTestPlatform('twitter');
              setTestIdentifier('@ApexFinanciaI');
            }}
            className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-rose-400 border border-rose-900/60 rounded"
          >
            [Homoglyph] @ApexFinanciaI (Capital I)
          </button>
          <button
            onClick={() => {
              setTestType('app');
              setTestPlatform('google_play');
              setTestIdentifier('com.apexfin.mobile');
              setTestPublisher('Apex Financial Technologies Ltd.');
            }}
            className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-emerald-900/60 rounded"
          >
            [Official] com.apexfin.mobile (Play Store)
          </button>
          <button
            onClick={() => {
              setTestType('app');
              setTestPlatform('google_play');
              setTestIdentifier('com.apex.fastwallet.bonus');
              setTestPublisher('Rogue Devs Studio');
            }}
            className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-rose-400 border border-rose-900/60 rounded"
          >
            [Fake App] com.apex.fastwallet.bonus
          </button>
        </div>

        {/* Simulation Output Card */}
        {simulationResult && (
          <div
            className={`p-4 rounded-lg border font-mono text-xs space-y-3 ${
              simulationResult.is_official_excluded
                ? 'bg-emerald-950/30 border-emerald-700/80 text-emerald-200'
                : simulationResult.risk_level === 'CRITICAL' || simulationResult.risk_level === 'HIGH'
                ? 'bg-rose-950/30 border-rose-800/80 text-rose-200'
                : 'bg-zinc-900 border-zinc-800 text-zinc-300'
            }`}
          >
            <div className="flex items-center justify-between border-b pb-2 border-zinc-800">
              <div className="flex items-center gap-2">
                {simulationResult.is_official_excluded ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                )}
                <span className="font-bold text-sm">
                  {simulationResult.is_official_excluded
                    ? 'STAGE: PHASE 0 PRE-FILTER INTERCEPTION'
                    : 'STAGE: MULTI-SIGNAL THREAT ANALYSIS EXECUTED'}
                </span>
              </div>
              <div className="font-bold px-2 py-0.5 rounded bg-zinc-950 text-white border border-zinc-800">
                Risk Level: {simulationResult.risk_level} (Score: {simulationResult.composite_risk_score}/100)
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-zinc-500 block">Candidate Tested:</span>
                <span className="text-white font-semibold">
                  {simulationResult.candidate.identifier} ({simulationResult.candidate.platform})
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Exclusion Status:</span>
                <span className="text-white font-semibold">
                  {simulationResult.is_official_excluded ? 'EXCLUDED BEFORE SCORING' : 'NOT OFFICIAL - EVALUATED'}
                </span>
              </div>
            </div>

            {simulationResult.is_official_excluded ? (
              <div className="bg-emerald-950/60 p-3 rounded border border-emerald-800/80 text-emerald-300 space-y-1">
                <div className="font-bold">✓ Safeguard Verified:</div>
                <div>{simulationResult.exclusion_reason}</div>
                <div className="text-[11px] text-zinc-400">
                  Because this matched an asset in the Brand Profile, the scoring engine was completely bypassed. No threat flags were raised.
                </div>
              </div>
            ) : (
              <div className="bg-rose-950/40 p-3 rounded border border-rose-800/60 text-rose-300 space-y-1">
                <div className="font-bold">Threat Signals Triggered ({simulationResult.signals.length}):</div>
                {simulationResult.signals.map((s: any) => (
                  <div key={s.code} className="text-xs text-zinc-300">
                    • <strong className="text-rose-300">[{s.code}]</strong> {s.label} (Score: {Math.round(s.score * 100)}%)
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table of Official Assets Whitelisted */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-zinc-200">
          Currently Protected Official Assets ({brand.official_social_accounts.length + brand.official_apps.length} Total)
        </h3>
        <p className="text-xs text-zinc-400">
          All candidates matching any record below are automatically safeguarded and never flagged.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Social accounts */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
            <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider mb-3">
              Official Social Handles
            </h4>
            <div className="space-y-2">
              {brand.official_social_accounts.map((acc) => (
                <div
                  key={`${acc.platform}-${acc.handle}`}
                  className="flex items-center justify-between p-2.5 rounded bg-zinc-950 border border-zinc-800/80 text-xs font-mono"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-zinc-500 uppercase text-[11px]">{acc.platform}:</span>
                    <span className="text-zinc-100 font-semibold">@{acc.handle}</span>
                  </div>
                  <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">
                    EXCLUDED
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Apps */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
            <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider mb-3">
              Official Mobile Apps
            </h4>
            <div className="space-y-2">
              {brand.official_apps.map((app) => (
                <div
                  key={`${app.platform}-${app.package_id}`}
                  className="p-2.5 rounded bg-zinc-950 border border-zinc-800/80 text-xs font-mono space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="text-zinc-500 uppercase text-[11px]">{app.platform}:</span>
                      <span className="text-zinc-100 font-semibold">{app.name}</span>
                    </div>
                    <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">
                      EXCLUDED
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 pl-3.5">
                    Package ID: <span className="text-zinc-300">{app.package_id}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 pl-3.5">
                    Publisher: <span className="text-zinc-300">{app.publisher}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
