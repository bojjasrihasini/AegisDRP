"""
Sample datasets for AegisDRP prototype.
Realistic cross-platform data for demonstrations, audits, and automated tests.
"""

from drp_engine import (
    BrandProfile,
    OfficialSocialAccount,
    OfficialMobileApp,
    CandidateAsset,
    PipelineDataSource
)

SAMPLE_BRAND_PROFILE = BrandProfile(
    brand_name="Apex Financial",
    official_logo_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
    logo_hash="0x7a3f81e05d2c94ba",
    official_domains=["apexfinancial.com", "apexfin.io"],
    brand_keywords=["apex financial", "apex bank", "apex wealth", "apex mobile"],
    official_social_accounts=[
        OfficialSocialAccount(
            platform="twitter",
            handle="ApexFinancial",
            url="https://twitter.com/ApexFinancial",
            verified=True
        ),
        OfficialSocialAccount(
            platform="instagram",
            handle="apexfinancial",
            url="https://instagram.com/apexfinancial",
            verified=True
        ),
        OfficialSocialAccount(
            platform="linkedin",
            handle="apex-financial",
            url="https://linkedin.com/company/apex-financial",
            verified=True
        ),
        OfficialSocialAccount(
            platform="youtube",
            handle="ApexFinancialOfficial",
            url="https://youtube.com/@ApexFinancialOfficial",
            verified=True
        ),
    ],
    official_apps=[
        OfficialMobileApp(
            platform="google_play",
            name="Apex Mobile Banking",
            package_id="com.apexfin.mobile",
            publisher="Apex Financial Technologies Ltd.",
            official_url="https://play.google.com/store/apps/details?id=com.apexfin.mobile"
        ),
        OfficialMobileApp(
            platform="apple_appstore",
            name="Apex Mobile Banking",
            package_id="id1598234120",
            publisher="Apex Financial Technologies Ltd.",
            official_url="https://apps.apple.com/app/id1598234120"
        ),
    ]
)

# Social Media Candidate Datasets
TWITTER_CANDIDATES = [
    # 1. Official Asset (MUST BE EXCLUDED)
    CandidateAsset(
        id="tw-001",
        asset_type="social_account",
        platform="twitter",
        name="Apex Financial",
        identifier="@ApexFinancial",
        url="https://twitter.com/ApexFinancial",
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",
        bio_or_description="Official account for Apex Financial Technologies Ltd. Institutional and retail banking solutions. FDIC Insured.",
        followers_or_downloads="240,000 followers",
        verified_badge=True,
        source_name="X / Twitter Public Stream"
    ),
    # 2. Clear Impersonator (Homoglyph 'I' instead of 'l' + phishing)
    CandidateAsset(
        id="tw-002",
        asset_type="social_account",
        platform="twitter",
        name="Apex FinanciaI Customer Care",
        identifier="@ApexFinanciaI",
        url="https://twitter.com/ApexFinanciaI",
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",  # Exact logo steal
        bio_or_description="Official account 24/7 dedicated customer care desk for Apex Financial users. Send DM for support or visit link to recover locked accounts.",
        followers_or_downloads="1,420 followers",
        verified_badge=False,
        source_name="X / Twitter Public Stream"
    ),
    # 3. Look-alike (Character swap: 'Ap3x')
    CandidateAsset(
        id="tw-003",
        asset_type="social_account",
        platform="twitter",
        name="Ap3x Financial Updates",
        identifier="@Ap3xFinancial",
        url="https://twitter.com/Ap3xFinancial",
        avatar_url="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94fe",
        bio_or_description="Daily community alerts, crypto airdrop bonuses and rewards for verified customers.",
        followers_or_downloads="3,890 followers",
        verified_badge=False,
        source_name="X / Twitter Public Stream"
    ),
    # 4. Look-alike (Added words: "Apex Financial Support")
    CandidateAsset(
        id="tw-004",
        asset_type="social_account",
        platform="twitter",
        name="Apex Financial Support Desk",
        identifier="@ApexSupportDesk",
        url="https://twitter.com/ApexSupportDesk",
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",
        bio_or_description="Official customer service agent. Send direct message with account ID to unlock withdrawals.",
        followers_or_downloads="850 followers",
        verified_badge=False,
        source_name="X / Twitter Public Stream"
    ),
    # 5. Benign unrelated account (MUST NOT BE FLAGGED)
    CandidateAsset(
        id="tw-005",
        asset_type="social_account",
        platform="twitter",
        name="Apex Mountain Hiking Club",
        identifier="@ApexMountainHike",
        url="https://twitter.com/ApexMountainHike",
        avatar_url="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x1122334455667788",
        bio_or_description="Pacific Northwest backpacking, mountaineering gear reviews, and weekend trail reports.",
        followers_or_downloads="12,400 followers",
        verified_badge=False,
        source_name="X / Twitter Public Stream"
    ),
]

INSTAGRAM_CANDIDATES = [
    # 1. Official Instagram (MUST BE EXCLUDED)
    CandidateAsset(
        id="ig-001",
        asset_type="social_account",
        platform="instagram",
        name="Apex Financial",
        identifier="@apexfinancial",
        url="https://instagram.com/apexfinancial",
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",
        bio_or_description="Smart digital banking & global investment infrastructure. Member FDIC.",
        followers_or_downloads="180,000 followers",
        verified_badge=True,
        source_name="Instagram Graph Ingestion"
    ),
    # 2. Spacing / Delimiter Mutation + Scam Giveaways
    CandidateAsset(
        id="ig-002",
        asset_type="social_account",
        platform="instagram",
        name="apex_financial_rewards",
        identifier="@apex_financial_rewards",
        url="https://instagram.com/apex_financial_rewards",
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",
        bio_or_description="Apex Financial official anniversary bonus giveaway! Tap bio link to claim bonus 500 USD instantly.",
        followers_or_downloads="2,150 followers",
        verified_badge=False,
        source_name="Instagram Graph Ingestion"
    ),
    # 3. Benign unrelated account (MUST NOT BE FLAGGED)
    CandidateAsset(
        id="ig-003",
        asset_type="social_account",
        platform="instagram",
        name="Apex Predator Fitness",
        identifier="@apexpredatorfit",
        url="https://instagram.com/apexpredatorfit",
        avatar_url="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x9988776655443322",
        bio_or_description="Elite athletic training facility and strength conditioning center in Austin, TX.",
        followers_or_downloads="45,000 followers",
        verified_badge=False,
        source_name="Instagram Graph Ingestion"
    ),
]

# App Store Candidate Datasets
GOOGLE_PLAY_CANDIDATES = [
    # 1. Official App (MUST BE EXCLUDED)
    CandidateAsset(
        id="gp-001",
        asset_type="mobile_app",
        platform="google_play",
        name="Apex Mobile Banking",
        identifier="com.apexfin.mobile",
        url="https://play.google.com/store/apps/details?id=com.apexfin.mobile",
        publisher="Apex Financial Technologies Ltd.",
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",
        bio_or_description="Manage your Apex accounts, transfer funds, track investments, and bank securely with biometric login.",
        followers_or_downloads="1,000,000+ downloads",
        verified_badge=True,
        source_name="Google Play Store Crawler"
    ),
    # 2. Clear Impersonator App (Publisher mismatch + stolen logo + unauthorized APK)
    CandidateAsset(
        id="gp-002",
        asset_type="mobile_app",
        platform="google_play",
        name="Apex Financial: Mobile Fast Wallet",
        identifier="com.apex.fastwallet.bonus",
        url="https://play.google.com/store/apps/details?id=com.apex.fastwallet.bonus",
        publisher="Apex FastFin Dev Studio Ltd.",  # UNAUTHORIZED PUBLISHER
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",  # Exact logo steal
        bio_or_description="Quick mobile access for all Apex Financial customers. Enter credentials to claim bonus balance and instant loan approval.",
        followers_or_downloads="5,000+ downloads",
        verified_badge=False,
        source_name="Google Play Store Crawler"
    ),
    # 3. Look-alike Package Squatting
    CandidateAsset(
        id="gp-003",
        asset_type="mobile_app",
        platform="google_play",
        name="Apex Mobile Banking - Pro Security",
        identifier="com.apexfin.security.update",
        url="https://play.google.com/store/apps/details?id=com.apexfin.security.update",
        publisher="Global Mobile Security Devs",
        avatar_url="https://images.unsplash.com/photo-1563986768609-322da13575f3?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94c0",  # Near-identical logo
        bio_or_description="Required 2FA verification app for Apex banking customers. Secure key generator.",
        followers_or_downloads="1,200 downloads",
        verified_badge=False,
        source_name="Google Play Store Crawler"
    ),
    # 4. Benign unrelated mobile app (MUST NOT BE FLAGGED)
    CandidateAsset(
        id="gp-004",
        asset_type="mobile_app",
        platform="google_play",
        name="Apex 3D Mountain Climber",
        identifier="com.peakgames.apexclimber",
        url="https://play.google.com/store/apps/details?id=com.peakgames.apexclimber",
        publisher="Peak Games Studio",
        avatar_url="https://images.unsplash.com/photo-1551632811-561732d1e306?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x00f1e2d3c4b5a697",
        bio_or_description="Realistic physics mountain climbing arcade simulation game with 50+ alpine peaks.",
        followers_or_downloads="500,000+ downloads",
        verified_badge=False,
        source_name="Google Play Store Crawler"
    ),
]

APPLE_APPSTORE_CANDIDATES = [
    # 1. Official iOS App (MUST BE EXCLUDED)
    CandidateAsset(
        id="ios-001",
        asset_type="mobile_app",
        platform="apple_appstore",
        name="Apex Mobile Banking",
        identifier="id1598234120",
        url="https://apps.apple.com/app/id1598234120",
        publisher="Apex Financial Technologies Ltd.",
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",
        bio_or_description="Official Apex Financial iOS client. Banking, treasury, and multi-currency transfers.",
        followers_or_downloads="4.8 stars (85k reviews)",
        verified_badge=True,
        source_name="Apple App Store RSS Feed"
    ),
    # 2. Impersonator App on iOS
    CandidateAsset(
        id="ios-002",
        asset_type="mobile_app",
        platform="apple_appstore",
        name="Apex Financial Support & Verification",
        identifier="id9823471011",
        url="https://apps.apple.com/app/id9823471011",
        publisher="FinTech Cloud Apps Inc.",
        avatar_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x7a3f81e05d2c94ba",
        bio_or_description="Official customer service agent tool for Apex Financial users. Direct ticket login portal.",
        followers_or_downloads="2.1 stars (12 reviews)",
        verified_badge=False,
        source_name="Apple App Store RSS Feed"
    ),
    # 3. Benign unrelated app
    CandidateAsset(
        id="ios-003",
        asset_type="mobile_app",
        platform="apple_appstore",
        name="Pacific Regional Bank Mobile",
        identifier="id1430992812",
        url="https://apps.apple.com/app/id1430992812",
        publisher="Pacific Regional Bancorp",
        avatar_url="https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=200&auto=format&fit=crop&q=80",
        logo_hash="0x3344556677889900",
        bio_or_description="Community banking for Pacific Northwest residents.",
        followers_or_downloads="4.5 stars (3k reviews)",
        verified_badge=False,
        source_name="Apple App Store RSS Feed"
    ),
]


def get_default_pipeline_sources() -> list[PipelineDataSource]:
    """Returns standard suite of data sources, including an unavailable source for graceful degradation testing."""
    return [
        PipelineDataSource(
            name="X / Twitter Public Stream",
            platform_type="social_media",
            candidates=TWITTER_CANDIDATES
        ),
        PipelineDataSource(
            name="Instagram Graph Ingestion",
            platform_type="social_media",
            candidates=INSTAGRAM_CANDIDATES
        ),
        PipelineDataSource(
            name="Google Play Store Crawler",
            platform_type="app_store",
            candidates=GOOGLE_PLAY_CANDIDATES
        ),
        PipelineDataSource(
            name="Apple App Store RSS Feed",
            platform_type="app_store",
            candidates=APPLE_APPSTORE_CANDIDATES
        ),
        # 5. Unavailable Source (Demonstrating graceful failure)
        PipelineDataSource(
            name="TikTok Public Graph API",
            platform_type="social_media",
            candidates=[],
            should_simulate_failure=True,
            failure_reason="HTTP 429 Too Many Requests: Rate limit exceeded on endpoint /v2/search/user"
        ),
        PipelineDataSource(
            name="Threads API Feed",
            platform_type="social_media",
            candidates=[],
            should_simulate_failure=True,
            failure_reason="HTTP 503 Service Temporarily Unavailable: Upstream provider gateway timeout"
        ),
    ]
