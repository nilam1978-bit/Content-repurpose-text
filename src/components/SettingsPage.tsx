import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Download,
  Upload,
  Sparkles,
  Hash,
  AtSign,
  ShieldCheck,
  FileJson
} from 'lucide-react';
import { BrandHandleEntry, BrandPlatformId, StudioSettings } from '../types';
import {
  DEFAULT_BRAND_HANDLES,
  DEFAULT_BRAND_VOICE,
  DEFAULT_HASHTAGS,
  DEFAULT_STUDIO_SETTINGS
} from '../utils/settingsStorage';

interface SettingsPageProps {
  isOpen: boolean;
  onClose: () => void;
  settings: StudioSettings;
  onUpdateSettings: (newSettings: StudioSettings) => void;
  initialTab?: 'brand' | 'backup';
  onExportFullBackup: () => void;
  onImportBackupFile: (file: File) => void;
  backupStats?: {
    libraryCount: number;
    projectsCount: number;
    writingCount: number;
  };
}

const PLATFORM_OPTIONS: Array<{
  id: BrandPlatformId;
  label: string;
  placeholder: string;
}> = [
  { id: 'instagram', label: 'Instagram', placeholder: '@wonderpads' },
  { id: 'tiktok', label: 'TikTok', placeholder: '@wonderpads' },
  { id: 'facebook', label: 'Facebook', placeholder: 'Wonder Pads Reusables' },
  { id: 'website', label: 'Website', placeholder: 'wonder-pads.com' },
  { id: 'email', label: 'Email', placeholder: 'hello@wonder-pads.com' },
  { id: 'phone', label: 'WhatsApp / Phone', placeholder: '+65 ...' },
  { id: 'youtube', label: 'YouTube', placeholder: '@wonderpads' }
];

const TONE_OPTIONS = [
  'Warm & Candid',
  'Educational & Gentle',
  'Empathetic & Reassuring',
  'Short & Punchy',
  'Singaporean Conversational'
];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  initialTab = 'brand',
  onExportFullBackup,
  onImportBackupFile,
  backupStats
}) => {
  const [activeTab, setActiveTab] = useState<'brand' | 'backup'>(initialTab);
  const [draft, setDraft] = useState<StudioSettings>(settings);
  const [newTag, setNewTag] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setActiveTab(initialTab);
    }
  }, [isOpen, settings, initialTab]);

  if (!isOpen) return null;

  const handles = draft.brandHandles || DEFAULT_BRAND_HANDLES;
  const hashtags = draft.defaultHashtags || DEFAULT_HASHTAGS;

  const handleSave = () => {
    onUpdateSettings({
      ...draft,
      defaultHandle: draft.defaultHandle.trim() || '@wonderpads',
      brandHandles: handles,
      defaultHashtags: hashtags
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1600);
  };

  const handleAddHandle = () => {
    const next: BrandHandleEntry = {
      id: `bh-${Date.now()}`,
      platform: 'instagram',
      value: ''
    };
    setDraft((prev) => ({
      ...prev,
      brandHandles: [...(prev.brandHandles || DEFAULT_BRAND_HANDLES), next]
    }));
  };

  const handleUpdateHandle = (id: string, patch: Partial<BrandHandleEntry>) => {
    setDraft((prev) => ({
      ...prev,
      brandHandles: (prev.brandHandles || []).map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry
      )
    }));
  };

  const handleRemoveHandle = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      brandHandles: (prev.brandHandles || []).filter((entry) => entry.id !== id)
    }));
  };

  const handleAddHashtag = () => {
    const raw = newTag
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));
    if (raw.length === 0) return;
    const merged = Array.from(new Set([...hashtags, ...raw]));
    setDraft((prev) => ({ ...prev, defaultHashtags: merged }));
    setNewTag('');
  };

  const handleRemoveHashtag = (tag: string) => {
    setDraft((prev) => ({
      ...prev,
      defaultHashtags: (prev.defaultHashtags || []).filter((t) => t !== tag)
    }));
  };

  const handleResetDefaults = () => {
    setDraft({
      ...DEFAULT_STUDIO_SETTINGS,
      brandVoice: DEFAULT_BRAND_VOICE,
      defaultHashtags: DEFAULT_HASHTAGS,
      brandHandles: DEFAULT_BRAND_HANDLES
    });
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#1F0E18]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[#E8D5E1] rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-[#361929]"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#F2E4EC] bg-[#FAF0F5] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-[#361929]">
              Brand Voice, Defaults &amp; Backup
            </h2>
            <p className="text-xs font-medium text-[#7A6170]">
              Writing voice, handles, default hashtags, and full JSON backup
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white hover:bg-[#F3DFEC] border border-[#E8D5E1] text-[#5C3A4F] flex items-center justify-center transition cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="px-5 pt-3 pb-2 border-b border-[#F2E4EC] flex items-center gap-2 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('brand')}
            className={`h-10 px-4 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'brand'
                ? 'bg-[#7A2359] text-white'
                : 'bg-[#FAF0F5] text-[#5C3A4F] hover:bg-[#F3DFEC]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Brand Voice &amp; Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('backup')}
            className={`h-10 px-4 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'backup'
                ? 'bg-[#7A2359] text-white'
                : 'bg-[#FAF0F5] text-[#5C3A4F] hover:bg-[#F3DFEC]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Backup &amp; Restore</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {activeTab === 'brand' ? (
            <>
              {/* Shop & Primary Handle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-extrabold text-[#4F263D]">Shop / Brand Name</span>
                  <input
                    type="text"
                    value={draft.shopName || ''}
                    onChange={(e) => setDraft({ ...draft, shopName: e.target.value })}
                    placeholder="Wonder Pads Reusables"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8D5E1] bg-white text-sm font-semibold text-[#361929] focus:outline-none focus:ring-2 focus:ring-[#7A2359]/30"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-extrabold text-[#4F263D]">Primary Handle</span>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-[#8E6F80] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={draft.defaultHandle || ''}
                      onChange={(e) => setDraft({ ...draft, defaultHandle: e.target.value })}
                      placeholder="@wonderpads"
                      className="w-full h-11 pl-9 pr-3.5 rounded-xl border border-[#E8D5E1] bg-white text-sm font-semibold text-[#361929] focus:outline-none focus:ring-2 focus:ring-[#7A2359]/30"
                    />
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-extrabold text-[#4F263D]">Short Tagline</span>
                  <input
                    type="text"
                    value={draft.tagline || ''}
                    onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                    placeholder="Handmade Cloth Pads · Singapore"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8D5E1] bg-white text-sm font-semibold text-[#361929] focus:outline-none focus:ring-2 focus:ring-[#7A2359]/30"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-extrabold text-[#4F263D]">Default Writing Tone</span>
                  <select
                    value={draft.defaultTone || 'Warm & Candid'}
                    onChange={(e) => setDraft({ ...draft, defaultTone: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8D5E1] bg-white text-sm font-semibold text-[#361929] focus:outline-none focus:ring-2 focus:ring-[#7A2359]/30"
                  >
                    {TONE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Brand Voice Guidance */}
              <label className="block space-y-1.5">
                <span className="text-xs font-extrabold text-[#4F263D]">
                  Brand Voice Notes (used when AI writes or rewrites slides)
                </span>
                <textarea
                  rows={3}
                  value={draft.brandVoice || ''}
                  onChange={(e) => setDraft({ ...draft, brandVoice: e.target.value })}
                  placeholder="Describe how Wonder Pads speaks to customers..."
                  className="w-full p-3.5 rounded-2xl border border-[#E8D5E1] bg-white text-sm leading-relaxed text-[#361929] focus:outline-none focus:ring-2 focus:ring-[#7A2359]/30"
                />
              </label>

              {/* Default Hashtags */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#4F263D] flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-[#7A2359]" />
                    Default Hashtags
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FAF0F5] border border-[#E8D5E1] text-xs font-bold text-[#7A2359]"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveHashtag(tag)}
                        className="text-[#8E6F80] hover:text-rose-700 cursor-pointer"
                        aria-label={`Remove ${tag}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddHashtag();
                      }
                    }}
                    placeholder="Add hashtags (e.g. #ZeroWastePeriod)"
                    className="flex-1 h-10 px-3.5 rounded-xl border border-[#E8D5E1] text-xs font-semibold text-[#361929] focus:outline-none focus:ring-2 focus:ring-[#7A2359]/30"
                  />
                  <button
                    type="button"
                    onClick={handleAddHashtag}
                    className="h-10 px-3.5 rounded-xl bg-[#FAF0F5] hover:bg-[#F3DFEC] border border-[#E8D5E1] text-xs font-extrabold text-[#7A2359] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Channel Handles */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#4F263D]">
                    Channel Handles &amp; Links
                  </span>
                  <button
                    type="button"
                    onClick={handleAddHandle}
                    className="text-xs font-extrabold text-[#7A2359] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Channel
                  </button>
                </div>
                <div className="space-y-2">
                  {handles.map((entry) => (
                    <div key={entry.id} className="flex items-center gap-2">
                      <select
                        value={entry.platform}
                        onChange={(e) =>
                          handleUpdateHandle(entry.id, {
                            platform: e.target.value as BrandPlatformId
                          })
                        }
                        className="h-10 px-3 rounded-xl border border-[#E8D5E1] bg-white text-xs font-bold text-[#361929]"
                      >
                        {PLATFORM_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={entry.value}
                        onChange={(e) => handleUpdateHandle(entry.id, { value: e.target.value })}
                        placeholder={
                          PLATFORM_OPTIONS.find((p) => p.id === entry.platform)?.placeholder || ''
                        }
                        className="flex-1 h-10 px-3 rounded-xl border border-[#E8D5E1] bg-white text-xs font-semibold text-[#361929]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveHandle(entry.id)}
                        className="w-10 h-10 rounded-xl border border-[#E8D5E1] text-[#8E6F80] hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        aria-label="Remove channel"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {backupStats && (
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-2xl bg-[#FAF0F5] border border-[#E8D5E1]">
                    <div className="text-lg font-black text-[#361929]">
                      {backupStats.libraryCount}
                    </div>
                    <div className="text-[11px] font-bold text-[#7A6170]">Imported Posts</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FAF0F5] border border-[#E8D5E1]">
                    <div className="text-lg font-black text-[#361929]">
                      {backupStats.projectsCount}
                    </div>
                    <div className="text-[11px] font-bold text-[#7A6170]">Saved Scripts</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FAF0F5] border border-[#E8D5E1]">
                    <div className="text-lg font-black text-[#361929]">
                      {backupStats.writingCount}
                    </div>
                    <div className="text-[11px] font-bold text-[#7A6170]">AI Writing Runs</div>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl border border-[#E8D5E1] bg-[#FDF9FB] space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#7A2359] text-white flex items-center justify-center shrink-0">
                    <FileJson className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#361929]">
                      Full Workspace Backup (JSON)
                    </h3>
                    <p className="text-xs text-[#6A4A5D] mt-0.5 leading-relaxed">
                      Downloads one backup file containing all your imported Library posts, post
                      edits &amp; posted status, saved scripts, Repurpose / Launch Pack history, and
                      Brand Voice settings.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onExportFullBackup}
                    className="h-10 px-4 rounded-xl bg-[#7A2359] hover:bg-[#5E1A44] text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Full Backup JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-10 px-4 rounded-xl bg-white hover:bg-[#FAF0F5] border border-[#E8D5E1] text-[#361929] text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-[#7A2359]" />
                    <span>Restore Backup JSON</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onImportBackupFile(file);
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#F2E4EC] bg-[#FAF0F5]/60 flex items-center justify-between gap-3">
          {activeTab === 'brand' ? (
            <>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="h-10 px-3.5 rounded-xl text-xs font-bold text-[#6A4A5D] hover:text-[#361929] hover:bg-white border border-transparent hover:border-[#E8D5E1] flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
              <div className="flex items-center gap-2">
                {savedNotice && (
                  <span className="text-xs font-extrabold text-emerald-700 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    Saved
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  className="h-10 px-5 rounded-xl bg-[#7A2359] hover:bg-[#5E1A44] text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
                >
                  Save Brand Settings
                </button>
              </div>
            </>
          ) : (
            <div className="w-full flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-5 rounded-xl bg-[#361929] text-white text-xs font-extrabold cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
