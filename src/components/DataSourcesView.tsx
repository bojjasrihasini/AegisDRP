import React from 'react';
import {
  Radio,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Server,
  Zap,
  Globe,
  Sliders,
} from 'lucide-react';
import { DataSourceStatus } from '../types';

interface DataSourcesViewProps {
  sources: DataSourceStatus[];
  onToggleSourceFailure: (sourceName: string) => void;
  onRefreshScan: () => void;
}

export const DataSourcesView: React.FC<DataSourcesViewProps> = ({
  sources,
  onToggleSourceFailure,
  onRefreshScan,
}) => {
  const operationalCount = sources.filter((s) => s.status === 'OPERATIONAL').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Radio className="w-5 h-5 text-blue-400" />
            </span>
            <h2 className="text-base font-bold text-zinc-100">
              Data Ingestion Sources &amp; Fault Tolerance
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Real-world resilience monitor. Demonstrates graceful degradation when external social or app store APIs rate-limit or fail.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded text-xs font-mono">
            <span className="text-zinc-500">Pipeline Coverage: </span>
            <span className="text-emerald-400 font-bold">
              {operationalCount} / {sources.length} Channels Live
            </span>
          </div>

          <button
            onClick={onRefreshScan}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-medium transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Poll Ingest Feeds</span>
          </button>
        </div>
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((src) => {
          const isOk = src.status === 'OPERATIONAL';

          return (
            <div
              key={src.source}
              className={`bg-zinc-950 border rounded-xl p-4 flex flex-col justify-between transition-colors ${
                isOk ? 'border-zinc-800 hover:border-zinc-700' : 'border-amber-800/80 bg-amber-950/10'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isOk ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                      }`}
                    />
                    <h3 className="font-bold text-sm text-zinc-100">{src.source}</h3>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase font-semibold ${
                      isOk
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                        : 'bg-amber-950 text-amber-400 border-amber-800'
                    }`}
                  >
                    {src.status}
                  </span>
                </div>

                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-zinc-400">
                    <span>Platform Category:</span>
                    <span className="text-zinc-200 capitalize">{src.platform.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Payload Items Ingested:</span>
                    <span className="text-zinc-200">{src.items_processed} candidates</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Response Latency:</span>
                    <span className="text-zinc-300">{src.latency_ms} ms</span>
                  </div>
                </div>

                {src.error && (
                  <div className="bg-amber-950/40 border border-amber-800/60 p-2.5 rounded text-[11px] font-mono text-amber-300 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-amber-400">
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                      Gracefully Handled Fault:
                    </div>
                    <div className="text-[10px] leading-relaxed text-zinc-300">{src.error}</div>
                    <div className="text-[10px] text-emerald-400 pt-0.5">
                      ✓ Pipeline logged error &amp; continued without interruption
                    </div>
                  </div>
                )}
              </div>

              {/* Simulation Toggle */}
              <div className="mt-4 pt-3 border-t border-zinc-900 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500 font-mono">Fault Injection:</span>
                <button
                  onClick={() => onToggleSourceFailure(src.source)}
                  className={`text-[11px] font-mono px-2.5 py-1 rounded border transition-colors ${
                    isOk
                      ? 'bg-zinc-900 text-zinc-400 hover:text-amber-400 hover:border-amber-800 border-zinc-800'
                      : 'bg-amber-950 text-amber-300 border-amber-800 hover:bg-amber-900'
                  }`}
                >
                  {isOk ? 'Simulate 503 Outage' : 'Restore Online'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Real-World Documentation Note */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-5 space-y-2 text-xs">
        <h4 className="font-bold font-mono text-zinc-300 uppercase tracking-wider">
          Data Sources Architectural Specification
        </h4>
        <div className="space-y-1 text-zinc-400 leading-relaxed font-sans">
          <p>
            1. <strong>X / Twitter Public Stream</strong>: Ingests candidate handles and profiles using Twitter API v2 recent search endpoint and public profile crawler.
          </p>
          <p>
            2. <strong>Instagram Graph Ingestion</strong>: Pulls business discovery feeds and public hashtag listings.
          </p>
          <p>
            3. <strong>Google Play Store Crawler</strong>: Uses public Play Store app search endpoint, extracting package IDs, developer names, icons, and descriptions.
          </p>
          <p>
            4. <strong>Apple App Store RSS / Search API</strong>: iTunes Search API querying software applications with bundle identifiers and developer IDs.
          </p>
          <p>
            5. <strong>TikTok &amp; Threads Feeds</strong>: Configured with upstream rate-limit and gateway timeout error interception demonstrating non-blocking pipeline execution.
          </p>
        </div>
      </div>
    </div>
  );
};
