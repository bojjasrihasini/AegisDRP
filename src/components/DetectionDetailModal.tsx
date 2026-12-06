import React, { useState } from 'react';
import {
  X,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  Gavel,
  FileText,
  Fingerprint,
  Info,
  Smartphone,
  Share2,
} from 'lucide-react';
import { DetectionResult, BrandProfile } from '../types';

interface DetectionDetailModalProps {
  detection: DetectionResult | null;
  brand: BrandProfile;
  onClose: () => void;
  onUpdateStatus: (candidateId: string, status: DetectionResult['reviewed_status']) => void;
}

export const DetectionDetailModal: React.FC<DetectionDetailModalProps> = ({
  detection,
  brand,
  onClose,
  onUpdateStatus,
}) => {
  const [activeTab, setActiveTab] = useState<'signals' | 'takedown' | 'raw'>('signals');
  const [copiedNotice, setCopiedNotice] = useState(false);

  if (!detection) return null;

  const { candidate, signals, composite_risk_score, risk_level, is_official_excluded } = detection;

  const generateTakedownNotice = () => {
    const date = new Date().toISOString().split('T')[0];
    const isApp = candidate.asset_type === 'mobile_app';

    return `FORMAL NOTICE OF BRAND IMPERSONATION & TRADEMARK INFRINGEMENT
Date: ${date}
To: Platform Abuse & Trust & Safety Legal Operations Team (${candidate.platform.toUpperCase()})
Re: Urgent Takedown Demand - Impersonation of ${brand.brand_name}

1. COMPLAINANT IDENTIFICATION:
- Authorized Brand: ${brand.brand_name}
- Official Website: ${brand.official_domains.join(', ')}
- Official Assets: ${brand.official_social_accounts.map((a) => `@${a.handle} (${a.platform})`).join('; ')}
- Official Application ID: ${brand.official_apps.map((a) => a.package_id).join(', ')}

2. INFRINGING CANDIDATE ASSET:
- Candidate Name: ${candidate.name}
- Platform Identifier: ${candidate.identifier}
- Direct URL: ${candidate.url}
${isApp ? `- Unauthorized Publisher/Developer: ${candidate.publisher || 'Unknown'}\n- Package ID: ${candidate.identifier}` : ''}
- Source Monitored: ${candidate.source_name}

3. TECHNICAL EVIDENCE & INFRINGEMENT SIGNALS:
- AegisDRP Threat Score: ${composite_risk_score}/100 [Severity: ${risk_level}]
- Fired Signals:
${signals
  .map(
    (s, idx) =>
      `  ${idx + 1}. [${s.code}] ${s.label} (Score: ${Math.round(s.score * 100)}%)\n     Detail: ${s.description}`
  )
  .join('\n')}

4. STATEMENT OF GOOD FAITH & RELIEF REQUESTED:
The entity operating under identifier "${candidate.identifier}" is falsely presenting itself as an authorized representative or application of ${brand.brand_name}. This poses immediate risk of phishing, credential harvesting, and deception to consumers.

We request immediate suspension, de-listing, and termination of this fraudulent entity pursuant to platform anti-impersonation policies and trademark protection rules.

Authorized Digital Risk Protection System: AegisDRP Engine
Audit Signature: SHA256-${candidate.id}-${Date.now().toString(16)}
`;
  };

  const handleCopyTakedown = () => {
    navigator.clipboard.writeText(generateTakedownNotice());
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-lg ${
                is_official_excluded
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : risk_level === 'CRITICAL'
                  ? 'bg-rose-950 text-rose-400 border border-rose-800'
                  : 'bg-amber-950 text-amber-400 border border-amber-800'
              }`}
            >
              {is_official_excluded ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-zinc-100">{candidate.name}</h2>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 uppercase">
                  {candidate.platform}
                </span>
              </div>
              <p className="text-xs font-mono text-zinc-400">{candidate.identifier}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right font-mono">
              <div className="text-[10px] text-zinc-500 uppercase">Risk Level</div>
              <div
                className={`text-sm font-bold ${
                  is_official_excluded
                    ? 'text-emerald-400'
                    : risk_level === 'CRITICAL'
                    ? 'text-rose-400'
                    : 'text-amber-400'
                }`}
              >
                {risk_level} ({composite_risk_score}/100)
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Tab Switcher */}
        <div className="flex items-center border-b border-zinc-800 bg-zinc-900/30 px-5 gap-4 text-xs font-medium">
          <button
            onClick={() => setActiveTab('signals')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'signals'
                ? 'border-amber-400 text-zinc-100'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Signal Analysis &amp; Comparison
          </button>
          <button
            onClick={() => setActiveTab('takedown')}
            className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'takedown'
                ? 'border-amber-400 text-zinc-100'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Gavel className="w-3.5 h-3.5 text-rose-400" />
            <span>Takedown Notice Package</span>
          </button>
          <button
            onClick={() => setActiveTab('raw')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'raw'
                ? 'border-amber-400 text-zinc-100'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Raw Audit JSON
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {activeTab === 'signals' && (
            <div className="space-y-6">
              {/* Side-by-side asset comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Official Reference Asset */}
                <div className="bg-zinc-900/40 border border-zinc-800 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <span className="text-[11px] font-mono text-emerald-400 font-semibold uppercase flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Official Brand Asset (Reference)
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">AUTHENTIC</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-700 overflow-hidden flex-shrink-0">
                      <img src={brand.official_logo_url} alt="Official Logo" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-100">{brand.brand_name}</h4>
                      <p className="text-zinc-400 font-mono text-xs">
                        {candidate.asset_type === 'social_account'
                          ? `@${brand.official_social_accounts[0]?.handle}`
                          : brand.official_apps[0]?.package_id}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 font-mono text-[11px] bg-zinc-950 p-2.5 rounded border border-zinc-800">
                    <div className="text-zinc-400">
                      Authorized Publisher:{' '}
                      <span className="text-zinc-200">{brand.official_apps[0]?.publisher}</span>
                    </div>
                    <div className="text-zinc-400">
                      Visual Hash Fingerprint:{' '}
                      <span className="text-emerald-400">{brand.logo_hash}</span>
                    </div>
                    <div className="text-zinc-400">
                      Authorized Domains:{' '}
                      <span className="text-zinc-300">{brand.official_domains.join(', ')}</span>
                    </div>
                  </div>
                </div>

                {/* Candidate Asset */}
                <div
                  className={`bg-zinc-900/40 border rounded-lg p-4 space-y-3 ${
                    is_official_excluded
                      ? 'border-emerald-800/80'
                      : 'border-rose-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <span
                      className={`text-[11px] font-mono font-semibold uppercase flex items-center gap-1.5 ${
                        is_official_excluded ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {is_official_excluded ? <ShieldCheck className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                      Candidate Under Investigation
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">
                      {candidate.source_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-700 overflow-hidden flex-shrink-0">
                      {candidate.avatar_url ? (
                        <img src={candidate.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-500 font-mono">
                          {candidate.name.substring(0, 2)}
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-100">{candidate.name}</h4>
                      <p className="text-zinc-400 font-mono text-xs">{candidate.identifier}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 font-mono text-[11px] bg-zinc-950 p-2.5 rounded border border-zinc-800">
                    <div className="text-zinc-400">
                      Reported Publisher:{' '}
                      <span
                        className={
                          signals.some((s) => s.code === 'UNAUTHORIZED_PUBLISHER')
                            ? 'text-rose-400 font-semibold'
                            : 'text-zinc-300'
                        }
                      >
                        {candidate.publisher || 'N/A (Social Profile)'}
                      </span>
                    </div>
                    <div className="text-zinc-400">
                      Candidate Logo Hash:{' '}
                      <span className="text-amber-400">{candidate.logo_hash || 'None'}</span>
                    </div>
                    <div className="text-zinc-400">
                      Metrics / Bio:{' '}
                      <span className="text-zinc-300">{candidate.followers_or_downloads || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio & Claims Callout */}
              {candidate.bio_or_description && (
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3 space-y-1">
                  <div className="text-[10px] font-mono uppercase text-zinc-500">
                    Profile Bio / Description Inspected
                  </div>
                  <p className="text-zinc-300 italic">{candidate.bio_or_description}</p>
                </div>
              )}

              {/* Fired Signals Detailed Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 font-mono">
                    Detection Signal Evidence Chain ({signals.length} Fired)
                  </h3>
                  <span className="text-[11px] font-mono text-zinc-500">
                    Explainable Multi-Signal Engine
                  </span>
                </div>

                {is_official_excluded ? (
                  <div className="bg-emerald-950/40 border border-emerald-800/80 rounded-lg p-4 text-emerald-200 space-y-2">
                    <div className="font-semibold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      Pre-Filter Exclusion Guard Triggered
                    </div>
                    <p className="text-zinc-300">
                      This entity was verified against the official Brand Profile in Phase 0. No threat scoring took place, preventing false positive notifications.
                    </p>
                  </div>
                ) : signals.length > 0 ? (
                  <div className="space-y-2.5">
                    {signals.map((sig, idx) => (
                      <div
                        key={sig.code}
                        className="bg-zinc-900/80 border border-zinc-800 rounded-lg p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-zinc-800 text-zinc-300 text-[11px] font-mono flex items-center justify-center font-bold">
                              {idx + 1}
                            </span>
                            <span className="font-semibold text-zinc-100 text-xs">{sig.label}</span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-950 text-zinc-400 border border-zinc-800">
                              {sig.code}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 font-mono text-[11px]">
                            <span className="text-zinc-400">
                              Weight: <strong className="text-zinc-200">{sig.weight.toFixed(2)}</strong>
                            </span>
                            <span className="text-amber-400 font-bold">
                              Confidence: {Math.round(sig.score * 100)}%
                            </span>
                          </div>
                        </div>

                        <p className="text-zinc-300 text-xs pl-7">{sig.description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-zinc-900/30 border border-zinc-800 rounded text-zinc-500 italic">
                    No signals fired. Entity determined to be benign and unrelated to official brand assets.
                  </div>
                )}
              </div>

              {/* Recommended Action Box */}
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono text-zinc-500 uppercase">
                    Automated Recommended Operation
                  </div>
                  <div className="text-xs font-semibold text-zinc-200 mt-0.5">
                    {detection.recommended_action}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateStatus(candidate.id, 'whitelisted')}
                    className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-xs transition-colors"
                  >
                    Mark Whitelisted
                  </button>
                  <button
                    onClick={() => onUpdateStatus(candidate.id, 'confirmed_threat')}
                    className="px-2.5 py-1.5 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded text-xs font-medium transition-colors"
                  >
                    Confirm Impersonator
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'takedown' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 font-mono">
                    Automated DMCA &amp; Abuse Takedown Notice
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Pre-generated legal notice complete with signal audit trail ready for platform trust &amp; safety submission.
                  </p>
                </div>
                <button
                  onClick={handleCopyTakedown}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded text-xs transition-colors"
                >
                  {copiedNotice ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedNotice ? 'Copied Notice!' : 'Copy Notice'}</span>
                </button>
              </div>

              <textarea
                readOnly
                value={generateTakedownNotice()}
                rows={16}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-4 font-mono text-[11px] text-zinc-200 leading-relaxed focus:outline-none resize-none"
              />
            </div>
          )}

          {activeTab === 'raw' && (
            <div className="space-y-3">
              <div className="text-[11px] font-mono text-zinc-400">
                Machine-readable JSON serialization for SIEM/SOAR ingestion:
              </div>
              <pre className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 font-mono text-[11px] text-zinc-300 overflow-x-auto max-h-[400px]">
                {JSON.stringify(detection, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-zinc-400">
            <span className="font-mono">Candidate ID: {candidate.id}</span>
            <span>·</span>
            <span className="font-mono">{candidate.source_name}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded font-medium transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
