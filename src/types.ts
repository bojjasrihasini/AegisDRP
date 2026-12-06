export interface OfficialSocialAccount {
  platform: 'twitter' | 'instagram' | 'linkedin' | 'facebook' | 'tiktok' | 'youtube';
  handle: string;
  url: string;
  verified: boolean;
}

export interface OfficialMobileApp {
  platform: 'google_play' | 'apple_appstore';
  name: string;
  package_id: string;
  publisher: string;
  official_url?: string;
}

export interface BrandProfile {
  brand_name: string;
  official_logo_url: string;
  logo_hash: string;
  official_social_accounts: OfficialSocialAccount[];
  official_apps: OfficialMobileApp[];
  official_domains: string[];
  brand_keywords: string[];
}

export interface CandidateAsset {
  id: string;
  asset_type: 'social_account' | 'mobile_app';
  platform: 'twitter' | 'instagram' | 'linkedin' | 'facebook' | 'tiktok' | 'google_play' | 'apple_appstore';
  name: string;
  identifier: string; // @handle or package ID
  url: string;
  publisher?: string;
  avatar_url?: string;
  logo_hash?: string;
  bio_or_description?: string;
  followers_or_downloads?: string;
  verified_badge?: boolean;
  source_name: string;
}

export interface DetectionSignal {
  code: string;
  label: string;
  description: string;
  score: number; // 0.0 - 1.0
  weight: number; // 0.0 - 1.0
}

export type RiskLevel = 'EXCLUDED' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface DetectionResult {
  candidate: CandidateAsset;
  is_official_excluded: boolean;
  risk_level: RiskLevel;
  composite_risk_score: number; // 0 - 100
  matched_official_asset?: string;
  signals: DetectionSignal[];
  exclusion_reason?: string;
  recommended_action: string;
  reviewed_status?: 'pending' | 'confirmed_threat' | 'takedown_requested' | 'whitelisted';
}

export interface DataSourceStatus {
  source: string;
  platform: 'social_media' | 'app_store';
  status: 'OPERATIONAL' | 'UNAVAILABLE';
  error?: string;
  items_processed: number;
  latency_ms: number;
}

export interface TestCaseResult {
  id: string;
  title: string;
  category: string;
  passed: boolean;
  description: string;
  details: string;
  duration_ms: number;
}
