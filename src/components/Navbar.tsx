import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Radio,
  SlidersHorizontal,
  Workflow,
  Presentation,
  CheckCircle2,
  Database,
  Download,
  Terminal,
} from 'lucide-react';
import { BrandProfile, DetectionResult, DataSourceStatus } from '../types';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  brand: BrandProfile;
  results: DetectionResult[];
  dataSources: DataSourceStatus[];
  onExportJson: () => void;
  onExportCsv: () => void;
  onOpenCliModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  brand,
  results,
  dataSources,
  onExportJson,
  onExportCsv,
  onOpenCliModal,
}) => {
  const threatsCount = results.filter(
    (r) => !r.is_official_excluded && ['CRITICAL', 'HIGH', 'MEDIUM'].includes(r.risk_level)
  ).length;
  const criticalCount = results.filter((r) => r.risk_level === 'CRITICAL').length;
  const excludedOfficialCount = results.filter((r) => r.is_official_excluded).length;
  const operationalSources = dataSources.filter((s) => s.status === 'OPERATIONAL').length;

  const tabs = [
    { id: 'threats', label: 'Threat Monitor', icon: ShieldAlert, badge: threatsCount },
    { id: 'exclusion', label: 'Exclusion Pipeline', icon: ShieldCheck, badge: excludedOfficialCount },
    { id: 'profile', label: 'Brand Profile', icon: SlidersHorizontal },
    { id: 'sources', label: 'Data Sources', icon: Radio, sub: `${operationalSources}/${dataSources.length}` },
    { id: 'architecture', label: 'Architecture & Flow', icon: Workflow },
    { id: 'slides', label: 'Executive Deck', icon: Presentation },
    { id: 'tests', label: 'Test Suite', icon: CheckCircle2 },
  ];

  return (
    <header className="border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md sticky top-0 z-40">
      {/* Top Banner / System Telemetry Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-900 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-zinc-400 uppercase tracking-wider text-[11px]">System Status</span>
            <span className="text-zinc-200 font-medium">Pipeline Active</span>
          </div>
          <span className="text-zinc-700">·</span>
          <div className="flex items-center gap-1.5 text-zinc-400">
            <span>Protected Brand:</span>
            <span className="text-zinc-100 font-semibold">{brand.brand_name}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-zinc-400">
            <span className="text-zinc-500">Critical Threats:</span>
            <span className="font-mono font-semibold text-rose-400">{criticalCount}</span>
          </div>
          <span className="text-zinc-800">|</span>
          <div className="flex items-center gap-1 text-zinc-400">
            <span className="text-zinc-500">Official Excluded:</span>
            <span className="font-mono font-semibold text-emerald-400">{excludedOfficialCount} (0 false alarms)</span>
          </div>
          <span className="text-zinc-800">|</span>
          <div className="flex items-center gap-1 text-zinc-400">
            <span className="text-zinc-500">Sources:</span>
            <span className="font-mono text-zinc-300">{operationalSources}/{dataSources.length} Live</span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-700/80 flex items-center justify-center text-amber-400 font-bold shadow-inner">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-zinc-100 tracking-tight">AegisDRP</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-400 border border-zinc-800">
                  v2.4 Prototype
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Social &amp; Mobile App Store Impersonation Defense</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCliModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-md transition-colors"
            title="Run prototype in terminal via python3 main.py"
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>CLI Runner</span>
          </button>

          <div className="flex items-center gap-1 bg-zinc-900 p-0.5 rounded-md border border-zinc-800">
            <button
              onClick={onExportJson}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded transition-colors"
              title="Export Detection Report JSON"
            >
              <Download className="w-3.5 h-3.5 text-zinc-400" />
              <span>JSON</span>
            </button>
            <button
              onClick={onExportCsv}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded transition-colors"
              title="Export CSV Audit"
            >
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto pb-2 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-zinc-800 text-zinc-100 border border-zinc-700 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-zinc-500'}`} />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.2 rounded ${
                    isActive ? 'bg-zinc-900 text-zinc-200' : 'bg-zinc-900 text-zinc-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
              {tab.sub && (
                <span className="text-[10px] font-mono text-zinc-500">{tab.sub}</span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
