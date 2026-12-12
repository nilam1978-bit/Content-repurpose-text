import React, { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  FileText,
  Sparkles,
  Quote,
  Settings,
  Copy,
  Check,
  ChevronDown,
  FileSpreadsheet,
  MoreHorizontal,
  FolderOpen,
  HelpCircle,
  Smartphone,
  RotateCcw
} from 'lucide-react';

export type AppTab = 'library' | 'write' | 'repurpose' | 'bank';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  hasDraft: boolean;
  onCopyScriptClean: () => void;
  onCopyAllPlain: () => void;
  onCopyCaptionOnly: () => void;
  onOpenSettings: (initialTab?: 'brand' | 'backup') => void;
  onOpenProjects: () => void;
  onOpenGuide: () => void;
  onOpenInstall?: () => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  hasDraft,
  onCopyScriptClean,
  onCopyAllPlain,
  onCopyCaptionOnly,
  onOpenSettings,
  onOpenProjects,
  onOpenGuide,
  onOpenInstall,
  onReset
}) => {
  const [copyOpen, setCopyOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (copyRef.current && !copyRef.current.contains(e.target as Node)) {
        setCopyOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const flashCopy = (id: string, fn: () => void) => {
    fn();
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
      setCopyOpen(false);
    }, 900);
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'library', label: 'Library', mobileLabel: 'Library', icon: BookOpen },
    { id: 'write', label: 'Write', mobileLabel: 'Write', icon: FileText },
    { id: 'repurpose', label: 'Repurpose', mobileLabel: 'Repurpose', icon: Sparkles },
    { id: 'bank', label: 'Content Bank', mobileLabel: 'Bank', icon: Quote }
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8D5E1] pt-safe-top px-safe-x">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-2">
          {/* Brand Identity */}
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className="flex items-center gap-2 text-left shrink-0 cursor-pointer group"
          >
            <img
              src="/assets/app-icons/content-studio-192-v1.png"
              alt="Wonder Pads"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-[#E8D5E1]"
            />
            <div className="leading-tight">
              <div className="text-sm font-black tracking-tight text-[#361929] group-hover:text-[#7A2359] transition">
                Wonder Pads
              </div>
              <div className="text-[10px] font-semibold text-[#7A6170] hidden sm:block">
                Content &amp; Planning Studio
              </div>
            </div>
          </button>

          {/* Desktop 4-Tab Navigation */}
          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-0.5 bg-[#FAF0F5] p-0.5 rounded-xl border border-[#E8D5E1]"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-extrabold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#7A2359] text-white shadow-xs'
                      : 'text-[#5C3A4F] hover:text-[#361929] hover:bg-white/80'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {hasDraft && (
              <div className="relative" ref={copyRef}>
                <button
                  type="button"
                  onClick={() => setCopyOpen((prev) => !prev)}
                  className="h-8 sm:h-9 px-2.5 rounded-lg text-xs font-extrabold bg-[#FAF0F5] hover:bg-[#F3DFEC] text-[#7A2359] border border-[#E8D5E1] transition flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Copy active script or caption"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Copy</span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>

                {copyOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 bg-white border border-[#E8D5E1] rounded-xl shadow-xl p-1 z-40">
                    <button
                      type="button"
                      onClick={() => flashCopy('script', onCopyScriptClean)}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] flex items-center justify-between cursor-pointer"
                    >
                      <span>Copy Script (Plain Text)</span>
                      {copiedId === 'script' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#8E6F80]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => flashCopy('caption', onCopyCaptionOnly)}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] flex items-center justify-between cursor-pointer"
                    >
                      <span>Copy Caption &amp; Hashtags</span>
                      {copiedId === 'caption' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#8E6F80]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => flashCopy('all', onCopyAllPlain)}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] flex items-center justify-between cursor-pointer"
                    >
                      <span>Copy Script + Caption</span>
                      {copiedId === 'all' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#8E6F80]" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => onOpenSettings('brand')}
              className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg text-xs font-extrabold bg-[#361929] hover:bg-[#4F263D] text-white transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              title="Brand voice, defaults, and full JSON backup"
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Backup / Settings</span>
              <span className="sm:hidden">Settings</span>
            </button>

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white hover:bg-[#FAF0F5] border border-[#E8D5E1] text-[#5C3A4F] flex items-center justify-center transition cursor-pointer"
                aria-label="More studio tools"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {moreOpen && (
                <div className="absolute right-0 mt-1.5 w-52 bg-white border border-[#E8D5E1] rounded-xl shadow-xl p-1 z-40">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenProjects();
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] flex items-center gap-2 cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-[#7A2359]" />
                    <span>Saved Projects &amp; Writing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenSettings('backup');
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] flex items-center gap-2 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#7A2359]" />
                    <span>Full Backup / Restore JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenGuide();
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] flex items-center gap-2 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#7A2359]" />
                    <span>Studio Guide &amp; Canva Tips</span>
                  </button>
                  {onOpenInstall && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenInstall();
                        setMoreOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] flex items-center gap-2 cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-[#7A2359]" />
                      <span>Install Mobile App</span>
                    </button>
                  )}
                  {hasDraft && (
                    <>
                      <div className="my-1 border-t border-[#F2E4EC]" />
                      <button
                        type="button"
                        onClick={() => {
                          onReset();
                          setMoreOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-bold text-rose-700 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear Current Draft</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Tight Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile sections"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8D5E1] px-1 pt-0.5 pb-safe-bottom"
      >
        <div className="grid grid-cols-4 gap-0.5 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-8 px-0.5 rounded-md flex flex-col items-center justify-center gap-0.5 text-[9.5px] leading-none font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#7A2359] text-white'
                    : 'text-[#6A4A5D] hover:bg-[#FAF0F5]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-full">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
