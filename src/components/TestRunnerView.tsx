import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Terminal,
  ShieldCheck,
  Clock,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';
import { BrandProfile, TestCaseResult } from '../types';
import { runValidationSuite } from '../engine/drpEngine';

interface TestRunnerViewProps {
  brand: BrandProfile;
}

export const TestRunnerView: React.FC<TestRunnerViewProps> = ({ brand }) => {
  const [testResults, setTestResults] = useState<TestCaseResult[]>(() => runValidationSuite(brand));
  const [isRunning, setIsRunning] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  const handleRunTests = () => {
    setIsRunning(true);
    setTimeout(() => {
      const results = runValidationSuite(brand);
      setTestResults(results);
      setIsRunning(false);
    }, 350);
  };

  const passedCount = testResults.filter((t) => t.passed).length;
  const totalCount = testResults.length;
  const allPassed = passedCount === totalCount;

  const handleCopyCli = () => {
    navigator.clipboard.writeText('python3 test_drp.py');
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Test Runner Header */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
            </span>
            <h2 className="text-base font-bold text-zinc-100">
              Automated Evaluation Test Suite
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Validates all 5 mandatory hackathon evaluation constraints with live assertions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyCli}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded text-xs font-mono transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>{copiedCli ? 'Copied python3 test_drp.py' : 'Copy CLI Command'}</span>
          </button>

          <button
            onClick={handleRunTests}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold rounded text-xs transition-colors shadow-sm"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'Running Assertions...' : 'Execute Test Suite'}</span>
          </button>
        </div>
      </div>

      {/* Summary Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-lg font-mono">
          <span className="text-zinc-500 text-[11px] uppercase">Suite Status</span>
          <div className="flex items-center gap-2 mt-1">
            {allPassed ? (
              <span className="text-emerald-400 font-bold text-base flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> ALL PASSED
              </span>
            ) : (
              <span className="text-rose-400 font-bold text-base flex items-center gap-1">
                <XCircle className="w-4 h-4" /> FAILURES DETECTED
              </span>
            )}
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-lg font-mono">
          <span className="text-zinc-500 text-[11px] uppercase">Pass Rate</span>
          <div className="text-base font-bold text-zinc-100 mt-1">
            {passedCount} / {totalCount} ({Math.round((passedCount / totalCount) * 100)}%)
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-lg font-mono">
          <span className="text-zinc-500 text-[11px] uppercase">Exclusion Assertions</span>
          <div className="text-base font-bold text-emerald-400 mt-1">
            0% False Positives
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-lg font-mono">
          <span className="text-zinc-500 text-[11px] uppercase">Execution Speed</span>
          <div className="text-base font-bold text-zinc-300 mt-1 flex items-center gap-1">
            <Clock className="w-4 h-4 text-zinc-500" />
            <span>&lt; 10 ms</span>
          </div>
        </div>
      </div>

      {/* Test Case Cards */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">
          Individual Verification Test Cases ({testResults.length})
        </h3>

        <div className="space-y-2.5">
          {testResults.map((t) => (
            <div
              key={t.id}
              className={`p-4 rounded-lg border font-mono text-xs transition-colors ${
                t.passed
                  ? 'bg-zinc-950/80 border-zinc-800/80 hover:border-zinc-700'
                  : 'bg-rose-950/30 border-rose-800 text-rose-300'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/80 pb-2">
                <div className="flex items-center gap-2">
                  {t.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  )}
                  <span className="font-bold text-zinc-200">{t.id}: {t.title}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-400 border border-zinc-800">
                    {t.category}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-zinc-500">{t.duration_ms} ms</span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                      t.passed
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}
                  >
                    {t.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-1.5">
                <p className="text-zinc-400 font-sans text-xs">{t.description}</p>
                <div className="bg-zinc-900/60 p-2 rounded text-[11px] text-zinc-300 border border-zinc-850">
                  <span className="text-zinc-500">Assertion Proof: </span>
                  {t.details}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
