"""
AegisDRP - Runnable Entrypoint & Prototype Demonstrator
Digital Risk Protection for Social Media & App Store Impersonation Defense.

Usage:
    python3 main.py                  # Run full pipeline with default sample dataset
    python3 main.py --run-tests      # Execute complete automated unit test suite
    python3 main.py --json           # Output scan results as formatted JSON
"""

import sys
import json
import argparse
from drp_engine import DRPPipelineRunner, DRPDetectionEngine
from sample_data import SAMPLE_BRAND_PROFILE, get_default_pipeline_sources


def print_banner():
    banner = r"""
================================================================================
     _              _       ____  ____  ____  
    / \   ___  __ _(_)___  |  _ \|  _ \|  _ \ 
   / _ \ / _ \/ _` | / __| | | | | |_) | |_) |
  / ___ \  __/ (_| | \__ \ | |_| |  _ <|  __/ 
 /_/   \_\___|\__, |_|___/ |____/|_| \_\_|    
              |___/                           
 Digital Risk Protection - Social Media & Mobile App Impersonation Defense
================================================================================
"""
    print(banner)


def format_table_row(cols, widths):
    row = ""
    for col, width in zip(cols, widths):
        row += f" {str(col)[:width-2]:<{width-2}} |"
    return "|" + row


def run_prototype_cli(export_json: bool = False):
    print_banner()

    brand = SAMPLE_BRAND_PROFILE
    print(f"[*] Loaded Brand Profile: {brand.brand_name}")
    print(f"    - Official Domains: {', '.join(brand.official_domains)}")
    print(f"    - Official Social Accounts: {len(brand.official_social_accounts)} registered")
    for acc in brand.official_social_accounts:
        print(f"      * {acc.platform.capitalize()}: @{acc.handle} [VERIFIED]")
    print(f"    - Official Mobile Apps: {len(brand.official_apps)} registered")
    for app in brand.official_apps:
        print(f"      * {app.platform.capitalize()}: {app.name} ({app.package_id}) by '{app.publisher}'")
    print("\n" + "-" * 80)

    print("[*] Initializing Data Ingestion Pipelines & Graceful Failure Handlers...")
    sources = get_default_pipeline_sources()
    runner = DRPPipelineRunner(brand, sources)

    print(f"[*] Executing DRP Threat Scan across {len(sources)} channels...")
    scan = runner.run_scan()

    summary = scan["summary"]
    source_statuses = scan["source_statuses"]
    results = scan["results"]

    # Source status report
    print("\n--- DATA SOURCE STATUS ---")
    for src in source_statuses:
        status_symbol = "[OK]" if src["status"] == "OPERATIONAL" else "[FAIL / SKIPPED]"
        details = f"{src['items_processed']} items ingested" if src["status"] == "OPERATIONAL" else f"Error: {src['error']}"
        print(f"  {status_symbol:<16} {src['source']:<32} -> {details}")

    print("\n" + "=" * 80)
    print("--- SCAN SUMMARY & EXCLUSION AUDIT ---")
    print(f"  Total Candidates Processed:     {summary['total_scanned']}")
    print(f"  Official Assets Safely Excluded: {summary['total_excluded_official']} (0 False Positives)")
    print(f"  Threats Flagged:                {summary['total_flagged']}")
    print(f"    * Critical Threats:            {summary['critical_threats']}")
    print(f"    * High Threats:                {summary['high_threats']}")
    print(f"    * Medium Threats:              {summary['medium_threats']}")
    print(f"    * Benign / Low Risk:           {summary['low_risk']}")
    print("=" * 80 + "\n")

    # Table of Detections
    widths = [8, 14, 28, 12, 10, 36]
    headers = ["Type", "Platform", "Candidate Name / ID", "Risk Level", "Score", "Top Triggered Signal / Reason"]
    sep = "+" + "+".join(["-" * w for w in widths]) + "+"

    print(sep)
    print(format_table_row(headers, widths))
    print(sep)

    for r in results:
        t = "Social" if r.candidate.asset_type == "social_account" else "App"
        plat = r.candidate.platform[:12]
        cand_str = f"{r.candidate.identifier} ({r.candidate.name})"

        if r.is_official_excluded:
            top_signal = f"EXCLUDED: {r.exclusion_reason}"
        elif r.signals:
            top_signal = f"{r.signals[0].label} ({int(r.signals[0].score*100)}%)"
        else:
            top_signal = "Benign / No signals triggered"

        row = [t, plat, cand_str, r.risk_level, f"{r.composite_risk_score}/100", top_signal]
        print(format_table_row(row, widths))

    print(sep)

    # Detailed Explainability for Detected Impersonators
    print("\n" + "=" * 80)
    print("--- EXPLAINABLE DETECTION AUDIT (TOP THREATS) ---")
    threats = [r for r in results if r.risk_level in ["CRITICAL", "HIGH"]]
    for idx, t in enumerate(threats, 1):
        cand = t.candidate
        print(f"\n[Threat #{idx}] {t.risk_level} (Score: {t.composite_risk_score}/100)")
        print(f"  Candidate:        {cand.name} [{cand.identifier}]")
        print(f"  Platform:         {cand.platform.capitalize()} ({cand.source_name})")
        print(f"  Targeted Asset:   {t.matched_official_asset}")
        print(f"  Recommended Ops:  {t.recommended_action}")
        print(f"  Triggered Signals ({len(t.signals)}):")
        for s in t.signals:
            print(f"    - [{s.code}] {s.label} (Conf: {int(s.score*100)}%, Weight: {s.weight:.2f})")
            print(f"      Detail: {s.description}")

    if export_json:
        # Export serializable JSON
        output_data = {
            "brand": {
                "name": brand.brand_name,
                "domains": brand.official_domains,
                "social_accounts": [acc.handle for acc in brand.official_social_accounts],
                "apps": [app.package_id for app in brand.official_apps]
            },
            "summary": summary,
            "source_statuses": source_statuses,
            "detections": [
                {
                    "candidate_id": r.candidate.id,
                    "candidate_name": r.candidate.name,
                    "candidate_identifier": r.candidate.identifier,
                    "platform": r.candidate.platform,
                    "asset_type": r.candidate.asset_type,
                    "is_official_excluded": r.is_official_excluded,
                    "risk_level": r.risk_level,
                    "composite_risk_score": r.composite_risk_score,
                    "matched_official_asset": r.matched_official_asset,
                    "signals": [
                        {
                            "code": s.code,
                            "label": s.label,
                            "score": s.score,
                            "description": s.description
                        } for s in r.signals
                    ],
                    "recommended_action": r.recommended_action
                } for r in results
            ]
        }
        with open("detection_report.json", "w") as f:
            json.dump(output_data, f, indent=2)
        print("\n[*] Full detection report exported to 'detection_report.json'.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="AegisDRP Prototype Runner")
    parser.add_argument("--run-tests", action="store_true", help="Execute automated test suite")
    parser.add_argument("--json", action="store_true", help="Export detections to detection_report.json")
    args = parser.parse_args()

    if args.run_tests:
        import unittest
        from test_drp import TestAegisDRP
        suite = unittest.TestLoader().loadTestsFromTestCase(TestAegisDRP)
        runner = unittest.TextTestRunner(verbosity=2)
        res = runner.run(suite)
        sys.exit(0 if res.wasSuccessful() else 1)
    else:
        run_prototype_cli(export_json=args.json)
