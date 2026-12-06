"""
Automated Test Suite for AegisDRP.
Covers all five explicit evaluation constraints:
1. Official accounts and apps from Brand Profile are NEVER flagged (exclusion pre-filter).
2. Clear impersonators are flagged with correct signals.
3. Look-alike variants (character swap, added word, spacing change) are caught.
4. Ordinary unrelated names are NOT flagged (no false positives).
5. An unavailable data source fails gracefully without halting the pipeline.
"""

import unittest
from drp_engine import (
    BrandProfile,
    OfficialSocialAccount,
    OfficialMobileApp,
    CandidateAsset,
    DRPDetectionEngine,
    DRPPipelineRunner,
    PipelineDataSource,
    LookalikeAnalyzer
)
from sample_data import SAMPLE_BRAND_PROFILE, get_default_pipeline_sources


class TestAegisDRP(unittest.TestCase):

    def setUp(self):
        self.profile = SAMPLE_BRAND_PROFILE
        self.engine = DRPDetectionEngine(self.profile)

    # -------------------------------------------------------------------------
    # CONSTRAINT 1: Official assets defined in the Brand Profile must NEVER be flagged
    # -------------------------------------------------------------------------
    def test_official_social_account_is_never_flagged(self):
        """Official Twitter/X and Instagram accounts must be excluded before scoring."""
        official_twitter = CandidateAsset(
            id="test-off-tw",
            asset_type="social_account",
            platform="twitter",
            name="Apex Financial",
            identifier="@ApexFinancial",
            url="https://twitter.com/ApexFinancial"
        )
        res = self.engine.analyze_candidate(official_twitter)
        self.assertTrue(res.is_official_excluded, "Official account must be identified as official.")
        self.assertEqual(res.risk_level, "EXCLUDED", "Risk level for official account must be EXCLUDED.")
        self.assertEqual(res.composite_risk_score, 0, "Composite risk score must be 0.")
        self.assertEqual(len(res.signals), 0, "No threat signals should ever be recorded for official assets.")

    def test_official_mobile_app_is_never_flagged(self):
        """Official Google Play and iOS apps must be excluded before scoring."""
        official_app = CandidateAsset(
            id="test-off-app",
            asset_type="mobile_app",
            platform="google_play",
            name="Apex Mobile Banking",
            identifier="com.apexfin.mobile",
            publisher="Apex Financial Technologies Ltd.",
            url="https://play.google.com/store/apps/details?id=com.apexfin.mobile"
        )
        res = self.engine.analyze_candidate(official_app)
        self.assertTrue(res.is_official_excluded, "Official app must be identified as official.")
        self.assertEqual(res.risk_level, "EXCLUDED")
        self.assertEqual(res.composite_risk_score, 0)

    # -------------------------------------------------------------------------
    # CONSTRAINT 2: Clear impersonator is flagged
    # -------------------------------------------------------------------------
    def test_clear_impersonator_is_flagged(self):
        """Candidate stealing logo + claiming to be official customer care must trigger high risk."""
        impersonator = CandidateAsset(
            id="test-fake-1",
            asset_type="social_account",
            platform="twitter",
            name="Apex Financial Customer Care Desk",
            identifier="@ApexCareOfficialDesk",
            url="https://twitter.com/ApexCareOfficialDesk",
            logo_hash="0x7a3f81e05d2c94ba",  # Exact logo match
            bio_or_description="Official customer service agent. Claim bonus 500 dollars or unlock your account."
        )
        res = self.engine.analyze_candidate(impersonator)
        self.assertFalse(res.is_official_excluded)
        self.assertIn(res.risk_level, ["CRITICAL", "HIGH"])
        self.assertGreaterEqual(res.composite_risk_score, 75)
        # Signals should contain logo match and affix keyword
        signal_codes = [s.code for s in res.signals]
        self.assertIn("LOGO_IDENTICAL_MATCH", signal_codes)
        self.assertIn("HIGH_RISK_AFFIX_KEYWORD", signal_codes)

    def test_unauthorized_publisher_app_is_flagged(self):
        """App mimicking brand name published by unauthorized developer must trigger UNAUTHORIZED_PUBLISHER."""
        fake_app = CandidateAsset(
            id="test-fake-app",
            asset_type="mobile_app",
            platform="google_play",
            name="Apex Financial Wallet & Quick Loan",
            identifier="com.apex.fastwallet.bonus",
            publisher="Rogue Devs Studio",  # Different developer
            url="https://play.google.com/store/apps/details?id=com.apex.fastwallet.bonus"
        )
        res = self.engine.analyze_candidate(fake_app)
        self.assertFalse(res.is_official_excluded)
        self.assertIn(res.risk_level, ["CRITICAL", "HIGH"])
        signal_codes = [s.code for s in res.signals]
        self.assertIn("UNAUTHORIZED_PUBLISHER", signal_codes)

    # -------------------------------------------------------------------------
    # CONSTRAINT 3: Look-alike variants (character swaps, added words, spacing)
    # -------------------------------------------------------------------------
    def test_lookalike_character_swap_is_caught(self):
        """Character swaps like 'Ap3x' (3 for e) or 'ApexFinanciaI' (I for l) must be detected."""
        swap_candidate = CandidateAsset(
            id="test-swap",
            asset_type="social_account",
            platform="twitter",
            name="Ap3x Financial",
            identifier="@Ap3xFinancial",
            url="https://twitter.com/Ap3xFinancial"
        )
        res = self.engine.analyze_candidate(swap_candidate)
        self.assertFalse(res.is_official_excluded)
        signal_codes = [s.code for s in res.signals]
        self.assertTrue(
            any(code in ["HOMOGLYPH_CHAR_SWAP", "HIGH_FUZZY_SIMILARITY", "SPACING_PUNCTUATION_MUTATION"] for code in signal_codes),
            f"Expected character swap detection, got: {signal_codes}"
        )
        self.assertGreater(res.composite_risk_score, 40)

    def test_lookalike_added_words_is_caught(self):
        """Affixes like 'Support', 'Helpdesk', 'Official', 'Claim' must be caught."""
        affix_candidate = CandidateAsset(
            id="test-affix",
            asset_type="social_account",
            platform="twitter",
            name="Apex Financial Support",
            identifier="@ApexFinancialSupport",
            url="https://twitter.com/ApexFinancialSupport"
        )
        res = self.engine.analyze_candidate(affix_candidate)
        signal_codes = [s.code for s in res.signals]
        self.assertIn("HIGH_RISK_AFFIX_KEYWORD", signal_codes)
        self.assertIn(res.risk_level, ["CRITICAL", "HIGH"])

    def test_lookalike_spacing_and_delimiters_is_caught(self):
        """Spacing mutations like 'apex-financial' or 'apex_financial_rewards' must be detected."""
        delim_candidate = CandidateAsset(
            id="test-delim",
            asset_type="social_account",
            platform="instagram",
            name="apex_financial",
            identifier="@apex_financial",
            url="https://instagram.com/apex_financial"
        )
        res = self.engine.analyze_candidate(delim_candidate)
        signal_codes = [s.code for s in res.signals]
        self.assertTrue(
            "SPACING_PUNCTUATION_MUTATION" in signal_codes or "BRAND_NAME_EMBEDDED" in signal_codes or "LOOKALIKE_HANDLE_SQUATTING" in signal_codes
        )

    # -------------------------------------------------------------------------
    # CONSTRAINT 4: Ordinary unrelated names are NOT flagged (no false positives)
    # -------------------------------------------------------------------------
    def test_unrelated_names_are_not_flagged(self):
        """Normal, legitimate businesses without brand mimicry must receive LOW or zero risk."""
        unrelated_1 = CandidateAsset(
            id="test-unrelated-1",
            asset_type="social_account",
            platform="twitter",
            name="Pacific Mountain Trail Guide",
            identifier="@PacificTrails",
            url="https://twitter.com/PacificTrails"
        )
        unrelated_2 = CandidateAsset(
            id="test-unrelated-2",
            asset_type="mobile_app",
            platform="google_play",
            name="Sunrise Weather Radar",
            identifier="com.sunrise.radar",
            publisher="Sunrise Meteorologic Corp",
            url="https://play.google.com/store/apps/details?id=com.sunrise.radar"
        )
        res1 = self.engine.analyze_candidate(unrelated_1)
        res2 = self.engine.analyze_candidate(unrelated_2)

        self.assertEqual(res1.risk_level, "LOW")
        self.assertEqual(res1.composite_risk_score, 0)
        self.assertEqual(len(res1.signals), 0)

        self.assertEqual(res2.risk_level, "LOW")
        self.assertEqual(res2.composite_risk_score, 0)
        self.assertEqual(len(res2.signals), 0)

    # -------------------------------------------------------------------------
    # CONSTRAINT 5: An unavailable source fails gracefully
    # -------------------------------------------------------------------------
    def test_unavailable_source_fails_gracefully(self):
        """If one or more data sources encounter an API outage or 503 error, the pipeline continues."""
        sources = get_default_pipeline_sources()
        runner = DRPPipelineRunner(self.profile, sources)
        scan_output = runner.run_scan()

        summary = scan_output["summary"]
        source_statuses = scan_output["source_statuses"]

        # Ensure pipeline ran and processed operational sources
        self.assertGreater(summary["total_scanned"], 0, "Operational sources must be scanned.")
        self.assertGreater(summary["total_flagged"], 0, "Threats should be identified from valid sources.")
        self.assertGreater(summary["total_excluded_official"], 0, "Official assets must be safeguarded.")

        # Ensure unavailable sources were logged with status UNAVAILABLE without crashing
        unavail = [s for s in source_statuses if s["status"] == "UNAVAILABLE"]
        self.assertTrue(len(unavail) >= 2, "Unavailable sources should be recorded as UNAVAILABLE.")
        for u in unavail:
            self.assertIsNotNone(u["error"])
            self.assertIn("unavailable", u["error"].lower())


if __name__ == "__main__":
    unittest.main()
