import React, { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { Header, AppTab } from './components/Header';
import { WriteWorkspace } from './components/WriteWorkspace';
import { HookGeneratorModal } from './components/HookGeneratorModal';
import { ProjectManager } from './components/ProjectManager';
import { PWAInstallModal } from './components/PWAInstallModal';
import { StudioInfoAccordion } from './components/StudioInfoAccordion';
import { SettingsPage } from './components/SettingsPage';
import { RepurposeScreen } from './components/RepurposeScreen';
import { ContentLibraryPage } from './components/ContentLibraryPage';
import { ContentBankScreen } from './components/ContentBankScreen';

import {
  Slide,
  CarouselProject,
  StudioSettings,
  CreateFormat,
  SavedWritingItem
} from './types';
import { buildSlidesFromScript } from './utils/smartSplitter';
import { parseRepurposedCarouselToSlides } from './utils/repurposeParser';
import { loadStudioSettings, saveStudioSettings } from './utils/settingsStorage';
import {
  loadProjects,
  saveProjects,
  loadActiveProjectId,
  saveActiveProjectId,
  loadSavedWriting,
  saveSavedWriting,
  downloadJsonFile,
  parseWorkspaceBackup
} from './utils/studioStorage';
import {
  loadUserLibraryPosts,
  saveUserLibraryPosts,
  loadLibraryPostOverrides,
  saveLibraryPostOverrides
} from './utils/libraryImport';
import {
  loadContentBankQuotes,
  saveContentBankQuotes
} from './data/contentBankSeed';
import {
  generateCarouselAi,
  generateHooksAi,
  generateCaptionAi
} from './services/gemini';
import {
  copyTextToClipboard,
  toSimpleText
} from './utils/textFormatter';

export default function App() {
  const [projects, setProjects] = useState<CarouselProject[]>(() => loadProjects());
  const [activeProjectId, setActiveProjectId] = useState<string | null>(() => loadActiveProjectId());
  const [savedWriting, setSavedWriting] = useState<SavedWritingItem[]>(() => loadSavedWriting());
  const [studioSettings, setStudioSettings] = useState<StudioSettings>(() => loadStudioSettings());

  const [sourceText, setSourceText] = useState<string>('');
  const [projectTitle, setProjectTitle] = useState<string>('Untitled Wonder Pads Post');
  const [slideCount, setSlideCount] = useState<number>(6);
  const [tone, setTone] = useState<string>(() => studioSettings.defaultTone || 'Warm & Candid');
  const [handle, setHandle] = useState<string>(() => studioSettings.defaultHandle || '@wonderpads');
  const [createFormat, setCreateFormat] = useState<CreateFormat>('carousel');

  const [caption, setCaption] = useState<string>('');
  const [hashtags, setHashtags] = useState<string[]>(() => studioSettings.defaultHashtags || []);
  const [hookVariations, setHookVariations] = useState<string[]>([]);

  // Default Home screen: Content Library
  const [activeTab, setActiveTab] = useState<AppTab>('library');

  // Loading & UI state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isGeneratingHooks, setIsGeneratingHooks] = useState<boolean>(false);
  const [isGeneratingCaption, setIsGeneratingCaption] = useState<boolean>(false);

  // Modals & Refresh sync
  const [isHookModalOpen, setIsHookModalOpen] = useState<boolean>(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [isPWAInstallOpen, setIsPWAInstallOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<'brand' | 'backup'>('brand');
  const [backupRefreshVersion, setBackupRefreshVersion] = useState<number>(0);
  const [deckVersion, setDeckVersion] = useState<number>(0);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [aiErrorAlert, setAiErrorAlert] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const slidesToEditableScript = (list: Slide[]): string =>
    list
      .map((s) => {
        const heading = s.title?.trim();
        const body = s.body?.trim();
        if (heading && body) return `# ${heading}\n${body}`;
        if (heading) return `# ${heading}`;
        return body || '';
      })
      .filter(Boolean)
      .join('\n\n');

  const extractFirstHook = (script: string): string => {
    const firstHeading = script
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l.startsWith('# ') && !l.startsWith('## '));
    if (firstHeading) return firstHeading.replace(/^#\s+/, '').trim();
    const firstLine = script
      .split('\n')
      .map((l) => l.trim())
      .find(Boolean);
    return (firstLine || '').replace(/^#+\s*/, '').trim();
  };

  const replaceFirstHookInScript = (script: string, newHook: string): string => {
    const cleanHook = newHook.trim();
    if (!cleanHook) return script;
    const lines = script.split('\n');
    const headingIdx = lines.findIndex((l) => /^\s*#\s+/.test(l) && !/^\s*##/.test(l));
    if (headingIdx !== -1) {
      lines[headingIdx] = `# ${cleanHook}`;
      return lines.join('\n');
    }
    if (!script.trim()) {
      return `# ${cleanHook}\n`;
    }
    return `# ${cleanHook}\n\n${script.trim()}`;
  };

  const deriveSlidesFromScript = useCallback(
    (scriptText: string): Slide[] => {
      if (!scriptText.trim()) return [];
      return buildSlidesFromScript(scriptText, {
        format: createFormat,
        splitMode: 'auto',
        requestedCount: slideCount,
        handle,
        includeCover: true,
        includeClosing: true
      });
    },
    [createFormat, slideCount, handle]
  );

  const persistProjectsList = useCallback((updater: (prev: CarouselProject[]) => CarouselProject[]) => {
    setProjects((prev) => {
      const next = updater(prev);
      saveProjects(next);
      return next;
    });
  }, []);

  const createOrUpdateActiveProject = useCallback(
    (override?: Partial<CarouselProject>) => {
      const script = override?.sourceText ?? sourceText;
      const cap = override?.caption ?? caption;
      const targetSlides = override?.slides ?? deriveSlidesFromScript(script);
      if (!script.trim() && !cap.trim() && targetSlides.length === 0) return;

      const now = new Date().toISOString();
      const projId = override?.id || activeProjectId || `proj-${Date.now()}`;
      if (!activeProjectId || override?.id) {
        setActiveProjectId(projId);
        saveActiveProjectId(projId);
      }

      persistProjectsList((prev) => {
        const existing = prev.find((p) => p.id === projId);
        const updatedProj: CarouselProject = {
          id: projId,
          title: override?.title ?? (projectTitle || targetSlides[0]?.title || 'Untitled Script'),
          handle: override?.handle ?? handle,
          slides: targetSlides,
          caption: override?.caption ?? caption,
          hashtags: override?.hashtags ?? hashtags,
          hookVariations: override?.hookVariations ?? hookVariations,
          sourceText: script,
          format: override?.format ?? createFormat,
          finished: override?.finished ?? existing?.finished ?? false,
          finishedAt: override?.finishedAt ?? existing?.finishedAt ?? null,
          archived: override?.archived ?? existing?.archived ?? false,
          createdAt: existing?.createdAt || now,
          updatedAt: now
        };
        return [updatedProj, ...prev.filter((p) => p.id !== projId)];
      });
    },
    [
      sourceText,
      deriveSlidesFromScript,
      activeProjectId,
      projectTitle,
      handle,
      caption,
      hashtags,
      hookVariations,
      createFormat,
      persistProjectsList
    ]
  );

  const handleSaveSettings = (next: StudioSettings) => {
    setStudioSettings(next);
    saveStudioSettings(next);
    if (next.defaultHandle?.trim()) {
      setHandle(next.defaultHandle.trim());
    }
    if (next.defaultTone?.trim()) {
      setTone(next.defaultTone.trim());
    }
    showToast('Brand settings saved ✓');
  };

  // AI Full Script Generation Call
  const handleGenerateAi = async () => {
    if (!sourceText.trim()) return;

    setIsGenerating(true);
    setAiErrorAlert(null);
    setActiveTab('write');

    try {
      const data = await generateCarouselAi({
        text: sourceText,
        slideCount,
        tone,
        handle,
        brandVoice: studioSettings.brandVoice
      });

      const generatedSlides = data.slides || [];
      const nextScript =
        generatedSlides.length > 0 ? slidesToEditableScript(generatedSlides) : sourceText;
      const nextTitle = data.title || generatedSlides[0]?.title || 'AI Script';
      const nextTags =
        data.hashtags && data.hashtags.length > 0
          ? data.hashtags
          : studioSettings.defaultHashtags || [];

      setProjectTitle(nextTitle);
      setSourceText(nextScript);
      setCaption(data.caption || '');
      setHashtags(nextTags);
      setHookVariations(data.hookVariations || []);
      createOrUpdateActiveProject({
        id: activeProjectId || `proj-${Date.now()}`,
        title: nextTitle,
        slides: generatedSlides,
        caption: data.caption || '',
        hashtags: nextTags,
        hookVariations: data.hookVariations || [],
        sourceText: nextScript
      });
      showToast(`Generated ${generatedSlides.length}-part script & caption ✓`);
    } catch (err) {
      const msg = (err as Error)?.message || 'AI request failed.';
      console.warn('AI generation failed:', err);
      setAiErrorAlert(`AI generation couldn't complete (${msg}).`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateCaptionForScript = async () => {
    const parsedSlides = deriveSlidesFromScript(sourceText);
    if (parsedSlides.length === 0) {
      showToast('Write or load a script first before generating a caption');
      return;
    }
    setIsGeneratingCaption(true);
    setAiErrorAlert(null);
    try {
      const res = await generateCaptionAi(parsedSlides, tone);
      if (res.caption) setCaption(res.caption);
      if (res.hashtags && res.hashtags.length > 0) setHashtags(res.hashtags);
      showToast('Generated Instagram caption & hashtags ✓');
    } catch (err) {
      const msg = (err as Error)?.message || 'Caption generation failed.';
      setAiErrorAlert(msg);
      showToast(msg);
    } finally {
      setIsGeneratingCaption(false);
    }
  };

  const handleRegenerateHooks = async () => {
    const topic = extractFirstHook(sourceText) || projectTitle || sourceText;
    if (!topic.trim()) {
      showToast('Add some text to your script first to generate hooks');
      return;
    }
    setIsGeneratingHooks(true);
    setAiErrorAlert(null);
    try {
      const hooks = await generateHooksAi(topic, tone);
      if (hooks && hooks.length > 0) {
        setHookVariations(hooks);
        showToast('Generated 5 fresh viral hooks ✓');
      }
    } catch (e) {
      const msg = (e as Error)?.message || 'Hook generation failed.';
      setAiErrorAlert(`Hook generation failed: ${msg}`);
      showToast(`Hook AI Error: ${msg}`);
    } finally {
      setIsGeneratingHooks(false);
    }
  };

  const handleOpenHooks = async () => {
    setIsHookModalOpen(true);
    if (hookVariations.length === 0) {
      await handleRegenerateHooks();
    }
  };

  const handleCopyScriptClean = async () => {
    if (!sourceText.trim()) {
      showToast('Script is empty');
      return;
    }
    const clean = toSimpleText(sourceText);
    const ok = await copyTextToClipboard(clean || sourceText.trim());
    showToast(ok ? 'Copied clean script text! ✓' : 'Copy failed');
  };

  const handleCopyCaption = async () => {
    const fullText = hashtags.length > 0 ? `${caption}\n\n${hashtags.join(' ')}` : caption;
    if (!fullText.trim()) {
      showToast('Caption & hashtags are empty');
      return;
    }
    const ok = await copyTextToClipboard(fullText.trim());
    showToast(ok ? 'Copied caption & hashtags! ✓' : 'Copy failed');
  };

  const handleCopyAllPlain = async () => {
    const parts: string[] = [];
    const cleanScript = toSimpleText(sourceText);
    if (cleanScript) parts.push(cleanScript);
    if (caption.trim()) parts.push(caption.trim());
    if (hashtags.length > 0) parts.push(hashtags.join(' '));
    if (parts.length === 0) {
      showToast('Nothing to copy yet');
      return;
    }
    const ok = await copyTextToClipboard(parts.join('\n\n'));
    showToast(ok ? 'Copied script & caption! ✓' : 'Copy failed');
  };

  const currentProjectObj: CarouselProject = {
    id: activeProjectId || `proj-${Date.now()}`,
    title: projectTitle || extractFirstHook(sourceText) || 'Untitled Script',
    handle,
    slides: deriveSlidesFromScript(sourceText),
    caption,
    hashtags,
    hookVariations,
    sourceText,
    format: createFormat,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const handleSaveCurrentProject = () => {
    if (!sourceText.trim() && !caption.trim()) {
      showToast('Add a script or caption first');
      return;
    }
    createOrUpdateActiveProject();
    showToast('Saved script to Saved Projects ✓');
  };

  const handleLoadProject = (proj: CarouselProject) => {
    const script = proj.sourceText || slidesToEditableScript(proj.slides || []);
    setActiveProjectId(proj.id);
    saveActiveProjectId(proj.id);
    setProjectTitle(proj.title || 'Untitled Script');
    setHandle(proj.handle || studioSettings.defaultHandle || '@wonderpads');
    setCaption(proj.caption || '');
    setHashtags(proj.hashtags || []);
    setHookVariations(proj.hookVariations || []);
    setSourceText(script);
    setCreateFormat(proj.format || (proj.slides?.length === 1 ? 'post' : 'carousel'));
    setDeckVersion((v) => v + 1);
    setActiveTab('write');
    showToast(`Loaded "${proj.title}" ✓`);
  };

  const handleLoadWritingToWrite = (item: SavedWritingItem) => {
    let nextScript = item.sourceText || '';
    let nextCaption = item.outputs?.['instagram-caption'] || item.outputs?.instagram_caption || '';
    const carouselOut = item.outputs?.['instagram-carousel'] || item.outputs?.carousel;
    if (carouselOut) {
      const parsedSlides = parseRepurposedCarouselToSlides(carouselOut, handle, slideCount);
      if (parsedSlides.length > 0) {
        nextScript = slidesToEditableScript(parsedSlides);
      }
    }
    setActiveProjectId(null);
    saveActiveProjectId(null);
    setSourceText(nextScript);
    setProjectTitle(item.title || 'Saved Writing');
    if (nextCaption) setCaption(nextCaption);
    setDeckVersion((v) => v + 1);
    setActiveTab('write');
    showToast(`Loaded "${item.title}" into Write ✓`);
  };

  const handleReset = () => {
    setActiveProjectId(null);
    saveActiveProjectId(null);
    setSourceText('');
    setProjectTitle('Untitled Wonder Pads Post');
    setCaption('');
    setHashtags(studioSettings.defaultHashtags || []);
    setHookVariations([]);
    setDeckVersion((v) => v + 1);
    setActiveTab('write');
    showToast('Draft cleared — ready for fresh writing ✓');
  };

  const handleExportFullBackup = () => {
    const userLibraryPosts = loadUserLibraryPosts();
    const libraryPostOverrides = loadLibraryPostOverrides();
    const contentBankQuotes = loadContentBankQuotes();
    const stamp = new Date().toISOString().slice(0, 10);

    downloadJsonFile(
      {
        app: 'wonder-pads-studio',
        version: 2,
        exportedAt: new Date().toISOString(),
        projects,
        savedWriting,
        settings: studioSettings,
        userLibraryPosts,
        libraryPostOverrides,
        contentBankQuotes
      },
      `wonder-pads-backup-${stamp}.json`
    );
    showToast('Downloaded full studio backup JSON ✓');
  };

  const handleImportBackupFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const raw = ev.target?.result as string;
        const parsed = parseWorkspaceBackup(raw);

        if (parsed.projects.length > 0) {
          persistProjectsList((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const merged = [...prev];
            for (const p of parsed.projects) {
              if (!existingIds.has(p.id)) merged.unshift(p);
            }
            return merged;
          });
        }

        if (parsed.savedWriting.length > 0) {
          const existingW = loadSavedWriting();
          const ids = new Set(existingW.map((w) => w.id));
          const mergedW = [...existingW];
          for (const w of parsed.savedWriting) {
            if (!ids.has(w.id)) mergedW.push(w);
          }
          saveSavedWriting(mergedW);
          setSavedWriting(mergedW);
        }

        if (parsed.userLibraryPosts && parsed.userLibraryPosts.length > 0) {
          const existingLib = loadUserLibraryPosts();
          const libIds = new Set(existingLib.map((p) => p.id));
          const mergedLib = [...existingLib];
          for (const p of parsed.userLibraryPosts) {
            if (p && p.id && !libIds.has(p.id)) mergedLib.push(p);
          }
          saveUserLibraryPosts(mergedLib);
        }

        if (parsed.libraryPostOverrides) {
          const existingOv = loadLibraryPostOverrides();
          saveLibraryPostOverrides({ ...existingOv, ...parsed.libraryPostOverrides });
        }

        if (parsed.contentBankQuotes && parsed.contentBankQuotes.length > 0) {
          const existingBank = loadContentBankQuotes();
          const bankIds = new Set(existingBank.map((q) => q.id));
          const mergedBank = [...existingBank];
          for (const q of parsed.contentBankQuotes) {
            if (q && q.id && !bankIds.has(q.id)) mergedBank.push(q);
          }
          saveContentBankQuotes(mergedBank);
        }

        if (parsed.settings) {
          handleSaveSettings(parsed.settings);
        }

        setBackupRefreshVersion((v) => v + 1);
        showToast(
          `Restored ${parsed.projects.length} scripts & ${parsed.userLibraryPosts?.length ?? 0} library posts ✓`
        );
      } catch (err) {
        showToast((err as Error).message || 'Could not import backup file');
      }
    };
    reader.readAsText(file);
  };

  const openPostInWrite = (
    nextSlides: Slide[],
    nextCaption: string,
    nextTags: string[],
    nextTitle?: string,
    rawScript?: string,
    nextFormat?: CreateFormat
  ) => {
    const resolvedFormat: CreateFormat = nextFormat || (nextSlides.length === 1 ? 'post' : 'carousel');
    const script = rawScript !== undefined ? rawScript : slidesToEditableScript(nextSlides);
    const titleToUse = nextTitle || nextSlides[0]?.title || 'Wonder Pads Post';
    setActiveProjectId(null);
    saveActiveProjectId(null);
    setCreateFormat(resolvedFormat);
    setProjectTitle(titleToUse);
    setCaption(nextCaption || '');
    setHashtags(nextTags.length > 0 ? nextTags : studioSettings.defaultHashtags || []);
    setSourceText(script);
    setHookVariations([]);
    setDeckVersion((v) => v + 1);
    setActiveTab('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasDraft = Boolean(sourceText.trim() || caption.trim());

  return (
    <div className="w-full min-h-screen bg-[#F8EDF5] text-[#361929] font-sans antialiased selection:bg-[#E8B8D8] selection:text-[#361929] flex flex-col">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasDraft={hasDraft}
        onCopyScriptClean={handleCopyScriptClean}
        onCopyAllPlain={handleCopyAllPlain}
        onCopyCaptionOnly={handleCopyCaption}
        onOpenSettings={(tab = 'brand') => {
          setSettingsInitialTab(tab);
          setIsSettingsOpen(true);
        }}
        onOpenProjects={() => setIsProjectModalOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenInstall={() => setIsPWAInstallOpen(true)}
        onReset={handleReset}
      />

      {activeTab === 'repurpose' ? (
        <RepurposeScreen
          defaultInput={sourceText}
          handle={handle}
          onBackToStudio={() => setActiveTab('library')}
          onOpenContentLibrary={() => setActiveTab('library')}
          onSendToCarousel={(newSlides, newCaption) => {
            openPostInWrite(
              newSlides,
              newCaption || '',
              studioSettings.defaultHashtags || [],
              newSlides[0]?.title || 'Repurposed Script'
            );
          }}
        />
      ) : (
        <main className="flex-1 w-full flex flex-col max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 pb-safe-main">
          {/* 1. CONTENT LIBRARY (DEFAULT HOME SCREEN) */}
          {activeTab === 'library' && (
            <ContentLibraryPage
              handle={handle}
              refreshVersion={backupRefreshVersion}
              onLoadCarousel={(nextSlides, nextCaption, nextTags, title, rawScript, nextFormat) =>
                openPostInWrite(nextSlides, nextCaption, nextTags, title, rawScript, nextFormat)
              }
              onShowToast={showToast}
            />
          )}

          {/* 2. STREAMLINED WRITE WORKSPACE (SCRIPT + CAPTION TABS) */}
          {activeTab === 'write' && (
            <div className="max-w-4xl mx-auto w-full">
              <WriteWorkspace
                deckVersion={deckVersion}
                projectTitle={projectTitle}
                onUpdateProjectTitle={setProjectTitle}
                sourceText={sourceText}
                setSourceText={setSourceText}
                caption={caption}
                onUpdateCaption={setCaption}
                hashtags={hashtags}
                defaultHashtags={studioSettings.defaultHashtags || []}
                onUpdateHashtags={setHashtags}
                brandVoice={studioSettings.brandVoice}
                isGenerating={isGenerating}
                isGeneratingCaption={isGeneratingCaption}
                onGenerateAi={handleGenerateAi}
                onGenerateCaptionAi={handleGenerateCaptionForScript}
                onOpenHookGenerator={handleOpenHooks}
                onCopyScriptClean={handleCopyScriptClean}
                onCopyCaptionOnly={handleCopyCaption}
                onCopyAllPlain={handleCopyAllPlain}
                onSaveProject={handleSaveCurrentProject}
                createOrUpdateActiveProject={createOrUpdateActiveProject}
                onOpenProjects={() => setIsProjectModalOpen(true)}
                onSendToRepurpose={() => {
                  const combined = [toSimpleText(sourceText), caption.trim()]
                    .filter(Boolean)
                    .join('\n\n');
                  setSourceText(combined || sourceText);
                  setActiveTab('repurpose');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenContentLibrary={() => setActiveTab('library')}
                onClearAll={handleReset}
                onShowToast={showToast}
              />
            </div>
          )}

          {/* 3. CONTENT BANK */}
          {activeTab === 'bank' && (
            <ContentBankScreen
              refreshVersion={backupRefreshVersion}
              onShowToast={showToast}
            />
          )}
        </main>
      )}

      {/* Modals */}
      <HookGeneratorModal
        isOpen={isHookModalOpen}
        onClose={() => setIsHookModalOpen(false)}
        hooks={hookVariations}
        currentHook={extractFirstHook(sourceText)}
        onSelectHook={(hook) => {
          setSourceText((prev) => replaceFirstHookInScript(prev, hook));
          if (!projectTitle || projectTitle === 'Untitled Wonder Pads Post') {
            setProjectTitle(hook.slice(0, 72));
          }
          showToast('Updated opening hook in Script ✓');
        }}
        onRegenerateHooks={handleRegenerateHooks}
        isLoading={isGeneratingHooks}
      />

      <ProjectManager
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        currentProject={currentProjectObj}
        onLoadProject={handleLoadProject}
        onSaveCurrentProject={handleSaveCurrentProject}
        onLoadWritingToWrite={handleLoadWritingToWrite}
      />

      <SettingsPage
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={studioSettings}
        onUpdateSettings={handleSaveSettings}
        initialTab={settingsInitialTab}
        onExportFullBackup={handleExportFullBackup}
        onImportBackupFile={handleImportBackupFile}
        backupStats={{
          libraryCount: loadUserLibraryPosts().length,
          projectsCount: projects.length,
          writingCount: savedWriting.length
        }}
      />

      <PWAInstallModal
        isOpen={isPWAInstallOpen}
        onClose={() => setIsPWAInstallOpen(false)}
        onShowToast={showToast}
      />

      {isGuideOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsGuideOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#1F0E18]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto relative"
          >
            <button
              type="button"
              onClick={() => setIsGuideOpen(false)}
              className="absolute right-4 top-4 z-10 w-9 h-9 rounded-xl bg-white border border-[#E8D5E1] text-[#5C3A4F] hover:text-[#361929] flex items-center justify-center shadow-xs cursor-pointer"
              aria-label="Close guide"
            >
              <X className="w-4 h-4" />
            </button>
            <StudioInfoAccordion />
          </div>
        </div>
      )}

      {aiErrorAlert && (
        <div className="fixed top-safe-alert right-4 sm:right-6 z-50 max-w-md w-[calc(100vw-32px)] bg-rose-50 border border-rose-300 text-rose-900 rounded-2xl shadow-xl p-3.5 flex items-start justify-between gap-2.5">
          <div className="text-xs font-bold leading-relaxed">{aiErrorAlert}</div>
          <button
            type="button"
            onClick={() => setAiErrorAlert(null)}
            className="text-rose-700 hover:text-rose-950 font-extrabold text-xs px-2 py-1 rounded-lg bg-white border border-rose-200 cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:right-6 z-50 bg-[#361929] text-white font-bold text-xs px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 border border-[#A8C3A0]/30">
          <span className="text-[#A8C3A0]">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
