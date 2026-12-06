import React, { useState } from 'react';
import {
  SlidersHorizontal,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon,
  Globe,
  Share2,
  Smartphone,
  Save,
  RotateCcw,
} from 'lucide-react';
import { BrandProfile, OfficialSocialAccount, OfficialMobileApp } from '../types';

interface BrandProfileViewProps {
  brand: BrandProfile;
  onSaveProfile: (updated: BrandProfile) => void;
  onResetToDefault: () => void;
}

export const BrandProfileView: React.FC<BrandProfileViewProps> = ({
  brand,
  onSaveProfile,
  onResetToDefault,
}) => {
  const [formData, setFormData] = useState<BrandProfile>({ ...brand });
  const [savedSuccess, setSavedSuccess] = useState(false);

  // New social account temporary input
  const [newSocialPlatform, setNewSocialPlatform] = useState<OfficialSocialAccount['platform']>('twitter');
  const [newSocialHandle, setNewSocialHandle] = useState('');

  // New app temporary input
  const [newAppPlatform, setNewAppPlatform] = useState<OfficialMobileApp['platform']>('google_play');
  const [newAppName, setNewAppName] = useState('');
  const [newAppPkg, setNewAppPkg] = useState('');
  const [newAppPub, setNewAppPub] = useState('');

  // New domain / keyword input
  const [newDomain, setNewDomain] = useState('');
  const [newKeyword, setNewKeyword] = useState('');

  // Validation
  const validate = (): string[] => {
    const errors: string[] = [];
    if (!formData.brand_name.trim() || formData.brand_name.trim().length < 2) {
      errors.push('Brand name is required and must be at least 2 characters.');
    }
    if (!formData.official_logo_url.trim()) {
      errors.push('Official logo URL/image is required.');
    }
    if (formData.official_social_accounts.length === 0 && formData.official_apps.length === 0) {
      errors.push('At least one official social account or mobile app must be defined.');
    }
    for (const acc of formData.official_social_accounts) {
      if (!acc.handle.trim()) {
        errors.push(`Social handle cannot be blank (${acc.platform}).`);
      }
    }
    for (const app of formData.official_apps) {
      if (!app.package_id.trim() || !app.publisher.trim()) {
        errors.push(`App '${app.name || 'Untitled'}' requires both package identifier and authorized publisher.`);
      }
    }
    return errors;
  };

  const validationErrors = validate();

  const handleAddSocial = () => {
    if (!newSocialHandle.trim()) return;
    const cleanHandle = newSocialHandle.replace(/^@/, '').trim();
    const newAcc: OfficialSocialAccount = {
      platform: newSocialPlatform,
      handle: cleanHandle,
      url: `https://${newSocialPlatform}.com/${cleanHandle}`,
      verified: true,
    };
    setFormData((prev) => ({
      ...prev,
      official_social_accounts: [...prev.official_social_accounts, newAcc],
    }));
    setNewSocialHandle('');
  };

  const handleRemoveSocial = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      official_social_accounts: prev.official_social_accounts.filter((_, i) => i !== index),
    }));
  };

  const handleAddApp = () => {
    if (!newAppPkg.trim() || !newAppPub.trim()) return;
    const newApp: OfficialMobileApp = {
      platform: newAppPlatform,
      name: newAppName.trim() || `${formData.brand_name} Mobile`,
      package_id: newAppPkg.trim(),
      publisher: newAppPub.trim(),
    };
    setFormData((prev) => ({
      ...prev,
      official_apps: [...prev.official_apps, newApp],
    }));
    setNewAppName('');
    setNewAppPkg('');
    setNewAppPub('');
  };

  const handleRemoveApp = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      official_apps: prev.official_apps.filter((_, i) => i !== index),
    }));
  };

  const handleAddDomain = () => {
    if (!newDomain.trim()) return;
    const clean = newDomain.replace(/https?:\/\//, '').trim();
    if (!formData.official_domains.includes(clean)) {
      setFormData((prev) => ({
        ...prev,
        official_domains: [...prev.official_domains, clean],
      }));
    }
    setNewDomain('');
  };

  const handleRemoveDomain = (d: string) => {
    setFormData((prev) => ({
      ...prev,
      official_domains: prev.official_domains.filter((item) => item !== d),
    }));
  };

  const handleSave = () => {
    if (validationErrors.length > 0) return;
    onSaveProfile(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-950 border border-zinc-800 p-5 rounded-xl">
        <div>
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-amber-400" />
            Brand Profile &amp; Reference Assets
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            This profile establishes the authoritative truth for all threat detections.
            Official assets registered here are guaranteed protection via Phase 0 Exclusion.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onResetToDefault}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded text-xs border border-zinc-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={handleSave}
            disabled={validationErrors.length > 0}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold rounded text-xs transition-colors shadow-sm"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savedSuccess ? 'Profile Saved!' : 'Save & Update Engine'}</span>
          </button>
        </div>
      </div>

      {/* Validation Status Banner */}
      {validationErrors.length > 0 ? (
        <div className="bg-rose-950/40 border border-rose-800/80 rounded-lg p-4 text-xs font-mono text-rose-300 space-y-1">
          <div className="font-bold flex items-center gap-2 text-rose-400">
            <AlertCircle className="w-4 h-4" />
            Profile Input Validation Warnings ({validationErrors.length}):
          </div>
          {validationErrors.map((err, i) => (
            <div key={i} className="pl-6">• {err}</div>
          ))}
        </div>
      ) : (
        <div className="bg-emerald-950/30 border border-emerald-800/60 rounded-lg p-3 text-xs font-mono text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Brand Profile inputs valid. All constraints satisfied.</span>
          </div>
          <span className="text-[11px] text-zinc-400">Auto-synced with DRP engine</span>
        </div>
      )}

      {/* Grid: Core Brand Info & Logo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core Identifiers */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-zinc-400">
            Core Organization Identity
          </h3>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-zinc-300">Brand / Company Name *</label>
            <input
              type="text"
              value={formData.brand_name}
              onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded px-3 py-2 text-xs text-zinc-100"
              placeholder="e.g. Apex Financial"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-zinc-300">Logo Perceptual Hash (Hex Fingerprint)</label>
            <input
              type="text"
              value={formData.logo_hash}
              onChange={(e) => setFormData({ ...formData, logo_hash: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded px-3 py-2 text-xs font-mono text-amber-300"
              placeholder="0x7a3f81e05d2c94ba"
            />
            <p className="text-[11px] text-zinc-500">
              64-bit dHash / aHash vector used to compute Hamming distance for logo impersonation detection.
            </p>
          </div>

          {/* Official Domains */}
          <div className="space-y-2 pt-2 border-t border-zinc-800">
            <label className="block text-xs font-mono text-zinc-300">Official Web Domains</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="e.g. apexfinancial.com"
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-xs text-zinc-200 font-mono"
              />
              <button
                onClick={handleAddDomain}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-medium"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {formData.official_domains.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1.5 text-xs font-mono bg-zinc-950 border border-zinc-800 px-2 py-0.5 rounded text-zinc-300"
                >
                  <Globe className="w-3 h-3 text-zinc-500" />
                  {d}
                  <button onClick={() => handleRemoveDomain(d)} className="text-zinc-500 hover:text-rose-400">
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Logo Preview & Visual Reference */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-zinc-400 flex items-center justify-between">
            <span>Official Trademark Logo Asset</span>
            <span className="text-emerald-400 text-[10px]">VERIFIED ASSET</span>
          </h3>

          <div className="flex items-center gap-4 bg-zinc-950 p-4 rounded-lg border border-zinc-800">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-700 flex-shrink-0 relative">
              <img
                src={formData.official_logo_url}
                alt="Brand Logo"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as any).src =
                    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80';
                }}
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-bold text-zinc-100">{formData.brand_name} Official Mark</div>
              <p className="text-[11px] text-zinc-400 truncate font-mono">{formData.official_logo_url}</p>
              <div className="text-[10px] text-zinc-500 font-mono">
                Hash: <span className="text-emerald-400">{formData.logo_hash}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-zinc-300">Logo Image URL</label>
            <input
              type="text"
              value={formData.official_logo_url}
              onChange={(e) => setFormData({ ...formData, official_logo_url: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded px-3 py-2 text-xs text-zinc-200 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Official Social Media Accounts Section */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-amber-400" />
              Official Social Media Accounts ({formData.official_social_accounts.length})
            </h3>
            <p className="text-xs text-zinc-400">
              Handles registered here are strictly excluded at Phase 0 and will never trigger impersonator alerts.
            </p>
          </div>
        </div>

        {/* Existing Accounts List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {formData.official_social_accounts.map((acc, index) => (
            <div
              key={`${acc.platform}-${acc.handle}-${index}`}
              className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 flex items-center justify-between text-xs font-mono"
            >
              <div className="min-w-0">
                <span className="text-zinc-500 uppercase text-[10px] block">{acc.platform}</span>
                <span className="text-zinc-100 font-semibold truncate block">@{acc.handle}</span>
                <span className="text-[10px] text-emerald-400">✓ Phase 0 Protected</span>
              </div>
              <button
                onClick={() => handleRemoveSocial(index)}
                className="p-1 text-zinc-500 hover:text-rose-400 transition-colors"
                title="Remove account"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Add Account Inline Form */}
        <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center gap-3">
          <select
            value={newSocialPlatform}
            onChange={(e) => setNewSocialPlatform(e.target.value as any)}
            className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-xs text-zinc-200"
          >
            <option value="twitter">X / Twitter</option>
            <option value="instagram">Instagram</option>
            <option value="linkedin">LinkedIn</option>
            <option value="youtube">YouTube</option>
            <option value="tiktok">TikTok</option>
            <option value="facebook">Facebook</option>
          </select>

          <input
            type="text"
            placeholder="Official Handle (e.g. ApexFinancial)"
            value={newSocialHandle}
            onChange={(e) => setNewSocialHandle(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-xs text-zinc-200 font-mono flex-1 min-w-[200px]"
          />

          <button
            onClick={handleAddSocial}
            className="flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium rounded text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Official Handle</span>
          </button>
        </div>
      </div>

      {/* Official Mobile Applications Section */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-amber-400" />
              Official Mobile Applications ({formData.official_apps.length})
            </h3>
            <p className="text-xs text-zinc-400">
              Official store apps, package IDs, and authorized publishers. Candidates matching these are 100% whitelisted.
            </p>
          </div>
        </div>

        {/* Existing Apps List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {formData.official_apps.map((app, index) => (
            <div
              key={`${app.platform}-${app.package_id}-${index}`}
              className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs font-mono space-y-1 relative"
            >
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 font-bold uppercase text-[10px]">{app.platform}</span>
                <button
                  onClick={() => handleRemoveApp(index)}
                  className="p-1 text-zinc-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-sm font-semibold text-zinc-100">{app.name}</div>
              <div className="text-zinc-400">
                Package ID: <span className="text-emerald-400 font-semibold">{app.package_id}</span>
              </div>
              <div className="text-zinc-400">
                Publisher: <span className="text-zinc-200">{app.publisher}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Add App Form */}
        <div className="pt-3 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 items-center">
          <select
            value={newAppPlatform}
            onChange={(e) => setNewAppPlatform(e.target.value as any)}
            className="bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="google_play">Google Play Store</option>
            <option value="apple_appstore">Apple App Store</option>
          </select>

          <input
            type="text"
            placeholder="App Title (e.g. Apex Mobile)"
            value={newAppName}
            onChange={(e) => setNewAppName(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-zinc-200"
          />

          <input
            type="text"
            placeholder="Package ID (e.g. com.apexfin.mobile)"
            value={newAppPkg}
            onChange={(e) => setNewAppPkg(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-zinc-200 font-mono"
          />

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Publisher (e.g. Apex Technologies)"
              value={newAppPub}
              onChange={(e) => setNewAppPub(e.target.value)}
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-zinc-200"
            />
            <button
              onClick={handleAddApp}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold rounded text-xs"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
