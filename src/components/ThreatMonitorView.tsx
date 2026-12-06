import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  Share2,
  ExternalLink,
  ChevronRight,
  Gavel,
  CheckCircle,
  Eye,
  SlidersHorizontal,
  LayoutGrid,
  List,
} from 'lucide-react';
import { DetectionResult, RiskLevel } from '../types';

interface ThreatMonitorViewProps {
  results: DetectionResult[];
  onSelectCandidate: (res: DetectionResult) => void;
  onOpenTakedown: (res: DetectionResult) => void;
  onUpdateStatus: (candidateId: string, status: DetectionResult['reviewed_status']) => void;
  onRunScan: () => void;
}

export const ThreatMonitorView: React.FC<ThreatMonitorViewProps> = ({
  results,
  onSelectCandidate,
  onOpenTakedown,
  onUpdateStatus,
  onRunScan,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const filteredResults = useMemo(() => {
    return results.filter((item) => {
      // Search
      const search = searchTerm.toLowerCase();
      const matchSearch =
        item.candidate.name.toLowerCase().includes(search) ||
        item.candidate.identifier.toLowerCase().includes(search) ||
        item.candidate.platform.toLowerCase().includes(search) ||
        (item.candidate.publisher && item.candidate.publisher.toLowerCase().includes(search));

      if (!matchSearch) return false;

      // Severity
      if (severityFilter === 'threats_only') {
        if (item.is_official_excluded || !['CRITICAL', 'HIGH', 'MEDIUM'].includes(item.risk_level)) {
          return false;
        }
      } else if (severityFilter === 'excluded') {
        if (!item.is_official_excluded) return false;
      } else if (severityFilter !== 'all') {
        if (item.risk_level.toLowerCase() !== severityFilter.toLowerCase()) return false;
      }

      // Platform
      if (platformFilter === 'social') {
        if (item.candidate.asset_type !== 'social_account') return false;
      } else if (platformFilter === 'apps') {
        if (item.candidate.asset_type !== 'mobile_app') return false;
      } else if (platformFilter !== 'all') {
        if (item.candidate.platform !== platformFilter) return false;
      }

      return true;
    });
  }, [results, searchTerm, severityFilter, platformFilter]);

  const severityBadge = (level: RiskLevel, isExcluded: boolean) => {
    if (isExcluded) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-emerald-950/80 text-emerald-400 border border-emerald-800/80">
          <ShieldCheck className="w-3 h-3" />
          OFFICIAL EXCLUDED
        </span>
      );
    }
    switch (level) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-rose-950/80 text-rose-400 border border-rose-800/80">
            <AlertTriangle className="w-3 h-3" />
            CRITICAL ({'>'}80%)
          </span>
        );
      case 'HIGH':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-amber-950/80 text-amber-400 border border-amber-800/80">
            <ShieldAlert className="w-3 h-3" />
            HIGH (65-80%)
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-yellow-950/80 text-yellow-400 border border-yellow-800/80">
            MEDIUM (45-64%)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-zinc-900 text-zinc-400 border border-zinc-800">
            LOW / BENIGN
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate name, @handle, package ID, or developer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded-md text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Severity Filter */}
            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-md p-1">
              <span className="text-[11px] text-zinc-500 px-2 font-mono">Severity:</span>
              <button
                onClick={() => setSeverityFilter('all')}
                className={`px-2 py-1 text-xs rounded ${
                  severityFilter === 'all' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setSeverityFilter('threats_only')}
                className={`px-2 py-1 text-xs rounded ${
                  severityFilter === 'threats_only' ? 'bg-rose-950 text-rose-300 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Threats Only
              </button>
              <button
                onClick={() => setSeverityFilter('excluded')}
                className={`px-2 py-1 text-xs rounded ${
                  severityFilter === 'excluded' ? 'bg-emerald-950 text-emerald-300 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Excluded
              </button>
            </div>

            {/* Platform Filter */}
            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-md p-1">
              <span className="text-[11px] text-zinc-500 px-2 font-mono">Platform:</span>
              <button
                onClick={() => setPlatformFilter('all')}
                className={`px-2 py-1 text-xs rounded ${
                  platformFilter === 'all' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setPlatformFilter('social')}
                className={`px-2 py-1 text-xs rounded ${
                  platformFilter === 'social' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Social
              </button>
              <button
                onClick={() => setPlatformFilter('apps')}
                className={`px-2 py-1 text-xs rounded ${
                  platformFilter === 'apps' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                App Stores
              </button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-md p-0.5">
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded ${viewMode === 'cards' ? 'bg-zinc-800 text-amber-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                title="Card View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded ${viewMode === 'table' ? 'bg-zinc-800 text-amber-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                title="SOC Table View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={onRunScan}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs rounded-md shadow-sm transition-colors"
            >
              Re-Scan Feeds
            </button>
          </div>
        </div>

        {/* Filter Counters */}
        <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400 font-mono">
          <div>
            Showing <span className="text-zinc-100 font-semibold">{filteredResults.length}</span> of {results.length} total monitored entities
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Critical: {results.filter((r) => r.risk_level === 'CRITICAL').length}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              High: {results.filter((r) => r.risk_level === 'HIGH').length}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Official Excluded: {results.filter((r) => r.is_official_excluded).length}
            </span>
          </div>
        </div>
      </div>

      {/* Grid or Table Display */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResults.map((item) => {
            const isCritical = item.risk_level === 'CRITICAL';
            const isHigh = item.risk_level === 'HIGH';
            const isExcluded = item.is_official_excluded;

            return (
              <div
                key={item.candidate.id}
                className={`relative bg-zinc-950 border rounded-lg p-4 transition-all hover:border-zinc-700 flex flex-col justify-between ${
                  isExcluded
                    ? 'border-emerald-900/40 bg-zinc-950/60'
                    : isCritical
                    ? 'border-rose-900/60 shadow-sm shadow-rose-950/20'
                    : isHigh
                    ? 'border-amber-900/50'
                    : 'border-zinc-800/80'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-md overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0 relative">
                        {item.candidate.avatar_url ? (
                          <img
                            src={item.candidate.avatar_url}
                            alt={item.candidate.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-600 font-mono text-xs">
                            {item.candidate.name.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        {item.candidate.asset_type === 'mobile_app' ? (
                          <div className="absolute bottom-0 right-0 bg-blue-600 p-0.5 rounded-tl">
                            <Smartphone className="w-2.5 h-2.5 text-white" />
                          </div>
                        ) : (
                          <div className="absolute bottom-0 right-0 bg-zinc-800 p-0.5 rounded-tl">
                            <Share2 className="w-2.5 h-2.5 text-zinc-300" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-semibold text-zinc-100 truncate" title={item.candidate.name}>
                            {item.candidate.name}
                          </h3>
                        </div>
                        <p className="text-xs font-mono text-zinc-400 truncate">
                          {item.candidate.identifier}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {severityBadge(item.risk_level, item.is_official_excluded)}
                      <span className="text-[10px] font-mono text-zinc-500 uppercase">
                        {item.candidate.platform}
                      </span>
                    </div>
                  </div>

                  {/* App Publisher if mobile app */}
                  {item.candidate.publisher && (
                    <div className="mb-2 text-[11px] text-zinc-400 bg-zinc-900/80 px-2 py-1 rounded border border-zinc-800 flex items-center justify-between">
                      <span className="text-zinc-500">Publisher:</span>
                      <span className={`font-mono truncate ml-1 ${item.signals.some((s) => s.code === 'UNAUTHORIZED_PUBLISHER') ? 'text-rose-400 font-semibold' : 'text-zinc-200'}`}>
                        {item.candidate.publisher}
                      </span>
                    </div>
                  )}

                  {/* Targeted Official Asset */}
                  {item.matched_official_asset && (
                    <div className="mb-2 text-[11px] text-zinc-400 bg-zinc-900/50 px-2 py-1 rounded border border-zinc-800/80">
                      <span className="text-zinc-500">Target Asset: </span>
                      <span className="text-zinc-300 font-medium">{item.matched_official_asset}</span>
                    </div>
                  )}

                  {/* Risk Score Progress Bar */}
                  {!item.is_official_excluded && (
                    <div className="mb-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-zinc-400">Risk Score:</span>
                        <span
                          className={`font-bold ${
                            isCritical ? 'text-rose-400' : isHigh ? 'text-amber-400' : 'text-zinc-400'
                          }`}
                        >
                          {item.composite_risk_score} / 100
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                        <div
                          className={`h-full transition-all duration-500 ${
                            isCritical
                              ? 'bg-rose-500'
                              : isHigh
                              ? 'bg-amber-500'
                              : item.risk_level === 'MEDIUM'
                              ? 'bg-yellow-500'
                              : 'bg-zinc-600'
                          }`}
                          style={{ width: `${item.composite_risk_score}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Triggered Signals */}
                  <div className="space-y-1.5 mb-3">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500">
                      {item.is_official_excluded ? 'Pre-Filter Rule:' : `Triggered Signals (${item.signals.length}):`}
                    </span>

                    {item.is_official_excluded ? (
                      <div className="text-xs text-emerald-400 font-mono bg-emerald-950/40 p-2 rounded border border-emerald-900/50">
                        ✓ {item.exclusion_reason}
                      </div>
                    ) : item.signals.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {item.signals.map((sig) => (
                          <span
                            key={sig.code}
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                              sig.code === 'LOGO_IDENTICAL_MATCH' || sig.code === 'UNAUTHORIZED_PUBLISHER'
                                ? 'bg-rose-950/80 text-rose-300 border-rose-800'
                                : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                            }`}
                            title={sig.description}
                          >
                            {sig.label}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-500 italic">No threat signals fired. Legitimate/Unrelated asset.</p>
                    )}
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="pt-3 border-t border-zinc-900 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectCandidate(item)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Deep-Dive Diff</span>
                  </button>

                  {!item.is_official_excluded && ['CRITICAL', 'HIGH'].includes(item.risk_level) && (
                    <button
                      onClick={() => onOpenTakedown(item)}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-300 bg-rose-950/70 hover:bg-rose-900/80 border border-rose-800 rounded transition-colors"
                      title="Generate DMCA & Platform Abuse Notice"
                    >
                      <Gavel className="w-3.5 h-3.5" />
                      <span>Takedown</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* SOC Table View */
        <div className="bg-zinc-950 border border-zinc-800 rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/80 border-b border-zinc-800 text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Candidate Asset</th>
                <th className="py-3 px-4">Platform</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Targeted Asset</th>
                <th className="py-3 px-4">Signals Fired</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-mono">
              {filteredResults.map((item) => (
                <tr key={item.candidate.id} className="hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0">
                        {item.candidate.avatar_url ? (
                          <img src={item.candidate.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-600 font-mono text-[10px]">
                            {item.candidate.name.substring(0, 2)}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-sans font-semibold text-zinc-200">{item.candidate.name}</div>
                        <div className="text-[11px] text-zinc-400">{item.candidate.identifier}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-zinc-400 uppercase">{item.candidate.platform}</td>
                  <td className="py-3 px-4">{severityBadge(item.risk_level, item.is_official_excluded)}</td>
                  <td className="py-3 px-4">
                    {item.is_official_excluded ? (
                      <span className="text-emerald-400">0/100</span>
                    ) : (
                      <span className={item.risk_level === 'CRITICAL' ? 'text-rose-400 font-bold' : 'text-zinc-300'}>
                        {item.composite_risk_score}/100
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-zinc-400 max-w-[200px] truncate">
                    {item.matched_official_asset || 'N/A'}
                  </td>
                  <td className="py-3 px-4">
                    {item.is_official_excluded ? (
                      <span className="text-emerald-400 text-[11px]">Guaranteed Pre-Exclusion</span>
                    ) : (
                      <span className="text-zinc-300 text-[11px]">{item.signals.length} Signals</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5 font-sans">
                      <button
                        onClick={() => onSelectCandidate(item)}
                        className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded border border-zinc-800"
                      >
                        Inspect
                      </button>
                      {!item.is_official_excluded && ['CRITICAL', 'HIGH'].includes(item.risk_level) && (
                        <button
                          onClick={() => onOpenTakedown(item)}
                          className="px-2 py-1 bg-rose-950 text-rose-300 hover:bg-rose-900 rounded border border-rose-800"
                        >
                          Takedown
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
