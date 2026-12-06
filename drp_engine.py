"""
AegisDRP - Core Detection Engine
Digital Risk Protection for Social Media & Mobile App Store Impersonation Defense.
"""

from dataclasses import dataclass, field, asdict
from typing import List, Dict, Optional, Any, Tuple
import re
import math
import json
import difflib


@dataclass
class OfficialSocialAccount:
    platform: str  # 'twitter', 'instagram', 'linkedin', 'facebook', 'tiktok', 'youtube'
    handle: str    # e.g., 'ApexFinancial'
    url: str       # e.g., 'https://twitter.com/ApexFinancial'
    verified: bool = True

    def normalized_handle(self) -> str:
        h = self.handle.strip().lower()
        if h.startswith('@'):
            h = h[1:]
        return h


@dataclass
class OfficialMobileApp:
    platform: str      # 'google_play', 'apple_appstore'
    name: str          # 'Apex Mobile Banking'
    package_id: str    # 'com.apexfin.mobile' or app store ID 'id1598234120'
    publisher: str     # 'Apex Financial Technologies Ltd.'
    official_url: str = ""

    def normalized_id(self) -> str:
        return self.package_id.strip().lower()


@dataclass
class BrandProfile:
    brand_name: str
    official_logo_url: str
    logo_hash: str  # Perceptual hash or hex color/feature vector
    official_social_accounts: List[OfficialSocialAccount]
    official_apps: List[OfficialMobileApp]
    official_domains: List[str] = field(default_factory=list)
    brand_keywords: List[str] = field(default_factory=list)

    def validate(self) -> Tuple[bool, List[str]]:
        errors = []
        if not self.brand_name or len(self.brand_name.strip()) < 2:
            errors.append("Brand name is required and must be at least 2 characters.")
        if not self.official_logo_url:
            errors.append("Official logo URL/path is required.")
        if not self.official_social_accounts and not self.official_apps:
            errors.append("At least one official social account or mobile app must be defined.")
        for acc in self.official_social_accounts:
            if not acc.handle or not acc.platform:
                errors.append(f"Invalid social account entry: {acc}")
        for app in self.official_apps:
            if not app.package_id or not app.publisher:
                errors.append(f"Invalid official app entry: {app}")
        return len(errors) == 0, errors

    def is_official_social(self, platform: str, handle: str) -> bool:
        norm_h = handle.strip().lower()
        if norm_h.startswith('@'):
            norm_h = norm_h[1:]
        platform_norm = platform.strip().lower()

        for acc in self.official_social_accounts:
            if acc.platform.lower() == platform_norm and acc.normalized_handle() == norm_h:
                return True
        return False

    def is_official_app(self, platform: str, package_id: str, publisher: str = "") -> bool:
        norm_id = package_id.strip().lower()
        platform_norm = platform.strip().lower()

        for app in self.official_apps:
            if app.platform.lower() == platform_norm and app.normalized_id() == norm_id:
                # Also verify publisher matches if provided
                if publisher:
                    if publisher.strip().lower() == app.publisher.strip().lower():
                        return True
                else:
                    return True
        return False


@dataclass
class CandidateAsset:
    id: str
    asset_type: str    # 'social_account' or 'mobile_app'
    platform: str      # 'twitter', 'instagram', 'linkedin', 'facebook', 'tiktok', 'google_play', 'apple_appstore'
    name: str          # Display name or app title
    identifier: str    # Handle (e.g. '@apex_support') or Package ID ('com.apex.fake')
    url: str
    publisher: Optional[str] = None  # Developer name for apps
    avatar_url: Optional[str] = None
    logo_hash: Optional[str] = None
    bio_or_description: Optional[str] = None
    followers_or_downloads: Optional[str] = None
    verified_badge: bool = False
    source_name: str = "Public Crawl"


@dataclass
class DetectionSignal:
    code: str             # e.g., 'LOOKALIKE_CHAR_SWAP', 'LOGO_VISUAL_SIMILARITY'
    label: str            # Human-readable title
    description: str      # Specific explanation of what triggered this signal
    score: float          # Raw confidence 0.0 - 1.0
    weight: float         # Importance weight 0.0 - 1.0


@dataclass
class DetectionResult:
    candidate: CandidateAsset
    is_official_excluded: bool
    risk_level: str       # 'EXCLUDED', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'
    composite_risk_score: int  # 0 to 100
    matched_official_asset: Optional[str]
    signals: List[DetectionSignal]
    exclusion_reason: Optional[str] = None
    recommended_action: Optional[str] = None


# Homoglyphs and common visual character substitutions
HOMOGLYPH_MAP = {
    '0': 'o', '1': 'l', 'i': 'l', 'l': 'i', 'v': 'u',
    'vv': 'w', 'rn': 'm', '3': 'e', '4': 'a', '@': 'a',
    '5': 's', '$': 's', '8': 'b', '!': 'i'
}

HIGH_RISK_AFFIXES = [
    'support', 'help', 'helpdesk', 'care', 'customercare', 'official',
    'secure', 'security', 'login', 'portal', 'bonus', 'claim', 'giveaway',
    'airdrop', 'rewards', 'verify', 'verification', 'recovery', 'desk',
    'agent', 'team', 'service', 'app', 'apk', 'crypto', 'wallet'
]


class LookalikeAnalyzer:
    """Detects character swaps, added scam words, spacing/punctuation mutations, and phonetic/visual mimics."""

    @staticmethod
    def normalize_string(text: str) -> str:
        """Strip punctuation and non-alphanumeric, lowercase."""
        return re.sub(r'[^a-z0-9]', '', text.lower())

    @staticmethod
    def de_homoglyph(text: str) -> str:
        """Replaces common character swaps with standard Latin characters."""
        res = text.lower()
        # multi-char swaps first
        res = res.replace('rn', 'm').replace('vv', 'w')
        for fake, real in HOMOGLYPH_MAP.items():
            res = res.replace(fake, real)
        return res

    @classmethod
    def analyze_name(cls, candidate_name: str, brand_name: str) -> Tuple[float, List[DetectionSignal]]:
        """Compares candidate name to official brand name and returns similarity score + fired signals."""
        signals: List[DetectionSignal] = []

        norm_cand = cls.normalize_string(candidate_name)
        norm_brand = cls.normalize_string(brand_name)

        if not norm_cand or not norm_brand:
            return 0.0, signals

        # 1. Exact match after stripping spacing/punctuation
        if norm_cand == norm_brand and candidate_name.lower() != brand_name.lower():
            signals.append(DetectionSignal(
                code="SPACING_PUNCTUATION_MUTATION",
                label="Spacing & Punctuation Mutation",
                description=f"Candidate '{candidate_name}' exactly matches brand '{brand_name}' when spacing and delimiters are removed.",
                score=0.95,
                weight=0.90
            ))

        # 2. Homoglyph / Character swap check
        de_homo_cand = cls.de_homoglyph(candidate_name)
        norm_de_homo = cls.normalize_string(de_homo_cand)
        if norm_de_homo == norm_brand and norm_cand != norm_brand:
            signals.append(DetectionSignal(
                code="HOMOGLYPH_CHAR_SWAP",
                label="Character Substitution / Homoglyph Attack",
                description=f"Candidate uses visual character swaps (e.g., '0'/'o', '1'/'l', 'rn'/'m') imitating '{brand_name}'.",
                score=0.92,
                weight=0.90
            ))

        # 3. Affix Attack (Added words: "Apex Financial Support", "Official Apex")
        cand_lower = candidate_name.lower()
        brand_lower = brand_name.lower()

        matched_affixes = []
        for affix in HIGH_RISK_AFFIXES:
            # Check if brand is present AND high risk keyword is attached
            if brand_lower in cand_lower and affix in cand_lower:
                matched_affixes.append(affix)

        if matched_affixes:
            signals.append(DetectionSignal(
                code="HIGH_RISK_AFFIX_KEYWORD",
                label="High-Risk Affix Keyword Added",
                description=f"Contains brand name combined with suspicious impersonator keywords: {', '.join(matched_affixes)}.",
                score=0.88,
                weight=0.85
            ))

        # 4. Standard String Metrics (SequenceMatcher & Levenshtein-like)
        matcher = difflib.SequenceMatcher(None, norm_brand, norm_cand)
        similarity = matcher.ratio()

        if norm_brand in norm_cand and len(norm_cand) <= len(norm_brand) + 12:
            # Substring match within tight length boundary
            signals.append(DetectionSignal(
                code="BRAND_NAME_EMBEDDED",
                label="Brand Name Fully Embedded",
                description=f"The exact brand string '{brand_name}' is contained inside '{candidate_name}'.",
                score=max(similarity, 0.75),
                weight=0.75
            ))
        elif similarity >= 0.78:
            signals.append(DetectionSignal(
                code="HIGH_FUZZY_SIMILARITY",
                label="High Name Similarity",
                description=f"String similarity score of {int(similarity * 100)}% to '{brand_name}'.",
                score=similarity,
                weight=0.70
            ))

        return similarity, signals


class LogoSimilarityAnalyzer:
    """Calculates perceptual hash similarity between candidate logo and official logo."""

    @staticmethod
    def hamming_distance(hex1: str, hex2: str) -> int:
        """Computes Hamming distance between two hex hashes."""
        try:
            val1 = int(hex1, 16)
            val2 = int(hex2, 16)
            return bin(val1 ^ val2).count('1')
        except Exception:
            return 64  # Max distance on error

    @classmethod
    def compare_hashes(cls, hash1: Optional[str], hash2: Optional[str]) -> Tuple[float, Optional[DetectionSignal]]:
        if not hash1 or not hash2:
            return 0.0, None

        # Clean hashes
        h1 = hash1.replace("0x", "").strip()
        h2 = hash2.replace("0x", "").strip()

        # If identical
        if h1.lower() == h2.lower():
            return 1.0, DetectionSignal(
                code="LOGO_IDENTICAL_MATCH",
                label="Identical Brand Logo Reuse",
                description="Exact perceptual visual hash match (100% resemblance to official brand logo).",
                score=1.0,
                weight=0.95
            )

        dist = cls.hamming_distance(h1, h2)
        # Assuming 64-bit perceptual hash (e.g., dHash or aHash)
        sim = max(0.0, 1.0 - (dist / 64.0))

        if sim >= 0.85:
            return sim, DetectionSignal(
                code="LOGO_VISUAL_MIMICRY",
                label="High Logo Visual Resemblance",
                description=f"Visual perceptual similarity of {int(sim * 100)}% (Hamming distance: {dist}/64).",
                score=sim,
                weight=0.85
            )
        elif sim >= 0.70:
            return sim, DetectionSignal(
                code="LOGO_PARTIAL_SIMILARITY",
                label="Moderate Logo Resemblance",
                description=f"Visual perceptual similarity of {int(sim * 100)}% to official mark.",
                score=sim,
                weight=0.60
            )

        return sim, None


class DRPDetectionEngine:
    """
    Main detection pipeline:
    1. Phase 0: Exclusion Check -> Official assets are NEVER flagged.
    2. Phase 1: Social Media Impersonation Analysis.
    3. Phase 2: App Store Impersonation Analysis.
    4. Phase 3: Composite Risk & Confidence Scoring.
    """

    def __init__(self, brand_profile: BrandProfile):
        self.brand_profile = brand_profile
        is_valid, errors = self.brand_profile.validate()
        if not is_valid:
            raise ValueError(f"Invalid Brand Profile: {'; '.join(errors)}")

    def is_official_asset(self, candidate: CandidateAsset) -> Tuple[bool, Optional[str]]:
        """
        CRITICAL EXCLUSION CHECK:
        Official assets defined in the Brand Profile must NEVER be flagged.
        This exclusion executes BEFORE scoring, so official assets are never scored or surfaced as threats.
        """
        # Social asset check
        if candidate.asset_type == "social_account":
            cand_handle = candidate.identifier.strip().lower()
            if cand_handle.startswith('@'):
                cand_handle = cand_handle[1:]

            for official in self.brand_profile.official_social_accounts:
                if official.platform.lower() == candidate.platform.lower():
                    if official.normalized_handle() == cand_handle:
                        return True, f"Matches official verified {candidate.platform.capitalize()} handle: @{official.handle}"

        # Mobile app check
        if candidate.asset_type == "mobile_app":
            cand_pkg = candidate.identifier.strip().lower()
            cand_pub = (candidate.publisher or "").strip().lower()

            for official_app in self.brand_profile.official_apps:
                if official_app.platform.lower() == candidate.platform.lower():
                    if official_app.normalized_id() == cand_pkg:
                        # Match package ID; also verify publisher if present
                        if not cand_pub or cand_pub == official_app.publisher.strip().lower():
                            return True, f"Matches official {candidate.platform.capitalize()} App: ID={official_app.package_id}, Publisher='{official_app.publisher}'"

        return False, None

    def analyze_candidate(self, candidate: CandidateAsset) -> DetectionResult:
        """Evaluates candidate against brand profile with strict pre-exclusion."""

        # -------------------------------------------------------------
        # STEP 1: EXCLUSION CHECK (MANDATORY CONSTRAINT)
        # Official assets must never be flagged or scored as threats.
        # -------------------------------------------------------------
        is_official, exclusion_reason = self.is_official_asset(candidate)
        if is_official:
            return DetectionResult(
                candidate=candidate,
                is_official_excluded=True,
                risk_level="EXCLUDED",
                composite_risk_score=0,
                matched_official_asset=exclusion_reason,
                signals=[],
                exclusion_reason=exclusion_reason,
                recommended_action="WHITELISTED: Official organization asset. Excluded from threat scoring."
            )

        # -------------------------------------------------------------
        # STEP 2: MULTI-SIGNAL ANALYSIS
        # -------------------------------------------------------------
        signals: List[DetectionSignal] = []
        matched_asset_info: Optional[str] = None

        # --- A. Name & Handle Analysis ---
        # Analyze Candidate Name
        _, name_signals = LookalikeAnalyzer.analyze_name(candidate.name, self.brand_profile.brand_name)
        signals.extend(name_signals)

        # Analyze Candidate Handle / Identifier
        clean_handle = candidate.identifier.replace('@', '').replace('.', ' ').replace('_', ' ').replace('-', ' ')
        _, handle_signals = LookalikeAnalyzer.analyze_name(clean_handle, self.brand_profile.brand_name)
        for s in handle_signals:
            if not any(existing.code == s.code for existing in signals):
                signals.append(s)

        # Match against official social handles if candidate is social
        if candidate.asset_type == "social_account":
            for official in self.brand_profile.official_social_accounts:
                if official.platform.lower() == candidate.platform.lower():
                    matcher = difflib.SequenceMatcher(None, official.normalized_handle(), candidate.identifier.strip().lower().lstrip('@'))
                    h_sim = matcher.ratio()
                    if h_sim >= 0.80 and h_sim < 1.0:
                        signals.append(DetectionSignal(
                            code="LOOKALIKE_HANDLE_SQUATTING",
                            label="Handle Squatting / Lookalike Handle",
                            description=f"Handle '{candidate.identifier}' has {int(h_sim*100)}% similarity to official @{official.handle}.",
                            score=h_sim,
                            weight=0.85
                        ))
                        matched_asset_info = f"Official @{official.handle} on {official.platform.capitalize()}"

        # --- B. Mobile App Store Specific Signals ---
        if candidate.asset_type == "mobile_app":
            for off_app in self.brand_profile.official_apps:
                if off_app.platform.lower() == candidate.platform.lower():
                    # Check publisher mismatch
                    cand_pub = candidate.publisher or "Unknown Developer"
                    off_pub = off_app.publisher

                    # If name is similar to brand or app name, but publisher is different
                    app_name_sim = difflib.SequenceMatcher(None, candidate.name.lower(), off_app.name.lower()).ratio()
                    brand_in_app = self.brand_profile.brand_name.lower() in candidate.name.lower()

                    if (app_name_sim >= 0.70 or brand_in_app):
                        matched_asset_info = f"Official App '{off_app.name}' ({off_app.package_id})"
                        if cand_pub.strip().lower() != off_pub.strip().lower():
                            signals.append(DetectionSignal(
                                code="UNAUTHORIZED_PUBLISHER",
                                label="Unauthorized App Developer/Publisher",
                                description=f"Published by '{cand_pub}' instead of authorized publisher '{off_pub}'.",
                                score=0.95,
                                weight=0.90
                            ))

                        # Package ID mimicry
                        if off_app.package_id.split('.')[1:3] == candidate.identifier.split('.')[1:3] if len(off_app.package_id.split('.')) > 2 and len(candidate.identifier.split('.')) > 2 else False:
                            signals.append(DetectionSignal(
                                code="PACKAGE_NAMESPACE_SQUATTING",
                                label="Package Identifier Namespace Squatting",
                                description=f"Package ID '{candidate.identifier}' squats on official namespace '{off_app.package_id}'.",
                                score=0.85,
                                weight=0.80
                            ))

        # --- C. Logo Visual Resemblance ---
        if candidate.logo_hash and self.brand_profile.logo_hash:
            logo_sim, logo_sig = LogoSimilarityAnalyzer.compare_hashes(
                candidate.logo_hash, self.brand_profile.logo_hash
            )
            if logo_sig:
                signals.append(logo_sig)

        # --- D. Bio / Description / Scam Indicators ---
        if candidate.bio_or_description:
            bio_lower = candidate.bio_or_description.lower()

            # Phishing keywords
            phishing_words = ['claim bonus', 'giveaway', 'airdrop', 'send dm for support', 'whatsapp us', 'telegram support', 'login here', 'unreleased apk', 'unlock account']
            found_phish = [pw for pw in phishing_words if pw in bio_lower]
            if found_phish:
                signals.append(DetectionSignal(
                    code="MALICIOUS_CALL_TO_ACTION",
                    label="Scam / Phishing Call-to-Action",
                    description=f"Bio/description advertises high-risk solicitations: '{', '.join(found_phish)}'.",
                    score=0.90,
                    weight=0.85
                ))

            # Falsely claiming "Official" in description
            if "official account" in bio_lower or "official customer service" in bio_lower or "official representative" in bio_lower:
                signals.append(DetectionSignal(
                    code="FALSE_OFFICIAL_CLAIM",
                    label="False Official Endorsement Claim",
                    description="Candidate explicitly claims to be the official brand channel without authorization.",
                    score=0.92,
                    weight=0.88
                ))

        # -------------------------------------------------------------
        # STEP 3: COMPOSITE SCORING & THRESHOLDING
        # Avoid over-flagging ordinary unrelated names.
        # -------------------------------------------------------------
        if not signals:
            return DetectionResult(
                candidate=candidate,
                is_official_excluded=False,
                risk_level="LOW",
                composite_risk_score=0,
                matched_official_asset=None,
                signals=[],
                exclusion_reason=None,
                recommended_action="BENIGN: No brand impersonation signals detected."
            )

        # Weighted calculation
        total_weight = sum(s.weight for s in signals)
        weighted_sum = sum(s.score * s.weight for s in signals)

        # Base score scaled 0-100
        raw_composite = (weighted_sum / total_weight) * 100 if total_weight > 0 else 0

        # Multi-signal synergy boost (if multiple distinct indicators fired, risk compounds)
        synergy_boost = min(20, (len(signals) - 1) * 6) if len(signals) > 1 else 0
        final_score = int(min(100, raw_composite + synergy_boost))

        # Categorize Risk Level
        if final_score >= 80 or any(s.code in ["UNAUTHORIZED_PUBLISHER", "LOGO_IDENTICAL_MATCH", "HOMOGLYPH_CHAR_SWAP"] for s in signals if s.score >= 0.90):
            risk_level = "CRITICAL"
            action = "IMMEDIATE TAKEDOWN: High-confidence active impersonator. Submit takedown to platform abuse desk."
        elif final_score >= 65:
            risk_level = "HIGH"
            action = "ESCALATE FOR TAKEDOWN: Significant brand mimicry and unauthorized usage detected."
        elif final_score >= 45:
            risk_level = "MEDIUM"
            action = "MONITOR: Potential trademark or brand infringement. Review profile changes."
        else:
            risk_level = "LOW"
            action = "BENIGN / LOW RISK: Insufficient signal correlation to justify action."

        if not matched_asset_info:
            matched_asset_info = f"Brand Name '{self.brand_profile.brand_name}'"

        return DetectionResult(
            candidate=candidate,
            is_official_excluded=False,
            risk_level=risk_level,
            composite_risk_score=final_score,
            matched_official_asset=matched_asset_info,
            signals=signals,
            exclusion_reason=None,
            recommended_action=action
        )


class PipelineDataSource:
    """Represents an integrated public API or dataset crawler with graceful degradation."""

    def __init__(self, name: str, platform_type: str, candidates: List[CandidateAsset], should_simulate_failure: bool = False, failure_reason: str = ""):
        self.name = name
        self.platform_type = platform_type
        self.candidates = candidates
        self.should_simulate_failure = should_simulate_failure
        self.failure_reason = failure_reason

    def fetch(self) -> Tuple[bool, List[CandidateAsset], Optional[str]]:
        if self.should_simulate_failure:
            return False, [], f"{self.name} unavailable: {self.failure_reason}"
        return True, self.candidates, None


class DRPPipelineRunner:
    """Executes multi-source monitoring scans while collecting audit telemetry."""

    def __init__(self, brand_profile: BrandProfile, data_sources: List[PipelineDataSource]):
        self.engine = DRPDetectionEngine(brand_profile)
        self.data_sources = data_sources

    def run_scan(self) -> Dict[str, Any]:
        results: List[DetectionResult] = []
        source_statuses: List[Dict[str, Any]] = []

        total_scanned = 0
        total_flagged = 0
        total_excluded_official = 0

        for source in self.data_sources:
            success, items, err_msg = source.fetch()
            if not success:
                source_statuses.append({
                    "source": source.name,
                    "platform": source.platform_type,
                    "status": "UNAVAILABLE",
                    "error": err_msg,
                    "items_processed": 0
                })
                # Graceful degradation: continue to other sources!
                continue

            source_statuses.append({
                "source": source.name,
                "platform": source.platform_type,
                "status": "OPERATIONAL",
                "error": None,
                "items_processed": len(items)
            })

            for candidate in items:
                total_scanned += 1
                res = self.engine.analyze_candidate(candidate)
                results.append(res)
                if res.is_official_excluded:
                    total_excluded_official += 1
                elif res.risk_level in ["CRITICAL", "HIGH", "MEDIUM"]:
                    total_flagged += 1

        return {
            "summary": {
                "total_scanned": total_scanned,
                "total_flagged": total_flagged,
                "total_excluded_official": total_excluded_official,
                "critical_threats": sum(1 for r in results if r.risk_level == "CRITICAL"),
                "high_threats": sum(1 for r in results if r.risk_level == "HIGH"),
                "medium_threats": sum(1 for r in results if r.risk_level == "MEDIUM"),
                "low_risk": sum(1 for r in results if r.risk_level == "LOW"),
            },
            "source_statuses": source_statuses,
            "results": results
        }
