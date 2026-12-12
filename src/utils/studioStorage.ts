import {
  CalendarEntry,
  CarouselProject,
  ContentBankQuote,
  ReadyPost,
  SavedWritingItem,
  StudioSettings
} from '../types';

const PROJECTS_KEY = 'wonderpads_projects_v1';
const LEGACY_PROJECTS_KEY = 'carouselcraft_saved_projects';
const SAVED_WRITING_KEY = 'wonderpads_saved_writing_v1';
const ACTIVE_PROJECT_ID_KEY = 'wonderpads_active_project_id_v1';

export function loadProjects(): CarouselProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    const legacy = localStorage.getItem(LEGACY_PROJECTS_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (Array.isArray(parsed)) {
        saveProjects(parsed);
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function saveProjects(projects: CarouselProject[]): boolean {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    localStorage.setItem(LEGACY_PROJECTS_KEY, JSON.stringify(projects));
    return true;
  } catch {
    return false;
  }
}

export function loadActiveProjectId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
  } catch {
    return null;
  }
}

export function saveActiveProjectId(id: string | null): void {
  try {
    if (id) localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id);
    else localStorage.removeItem(ACTIVE_PROJECT_ID_KEY);
  } catch {
    // ignore
  }
}

export function loadSavedWriting(): SavedWritingItem[] {
  try {
    const raw = localStorage.getItem(SAVED_WRITING_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedWriting(items: SavedWritingItem[]): boolean {
  try {
    localStorage.setItem(SAVED_WRITING_KEY, JSON.stringify(items.slice(0, 60)));
    return true;
  } catch {
    return false;
  }
}

export function appendSavedWriting(item: SavedWritingItem): SavedWritingItem[] {
  const existing = loadSavedWriting();
  const next = [item, ...existing.filter((x) => x.id !== item.id)].slice(0, 60);
  saveSavedWriting(next);
  return next;
}

export interface WorkspaceBackupPayload {
  app: 'wonder-pads-studio';
  version: number;
  exportedAt: string;
  projects: CarouselProject[];
  savedWriting: SavedWritingItem[];
  settings?: StudioSettings;
  calendarEntries?: CalendarEntry[];
  userLibraryPosts?: ReadyPost[];
  libraryPostOverrides?: Record<string, Partial<ReadyPost>>;
  contentBankQuotes?: ContentBankQuote[];
}

export function downloadJsonFile(payload: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildSingleProjectBackup(project: CarouselProject): WorkspaceBackupPayload {
  return {
    app: 'wonder-pads-studio',
    version: 2,
    exportedAt: new Date().toISOString(),
    projects: [project],
    savedWriting: []
  };
}

export function parseWorkspaceBackup(rawText: string): {
  projects: CarouselProject[];
  savedWriting: SavedWritingItem[];
  settings?: StudioSettings;
  calendarEntries?: CalendarEntry[];
  userLibraryPosts?: ReadyPost[];
  libraryPostOverrides?: Record<string, Partial<ReadyPost>>;
  contentBankQuotes?: ContentBankQuote[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file structure is unrecognized.');
  }

  const obj = parsed as Record<string, unknown>;
  // Single project direct export or full workspace backup
  if (Array.isArray(obj.slides) && typeof obj.title === 'string') {
    const proj = obj as unknown as CarouselProject;
    return {
      projects: [{ ...proj, id: proj.id || `proj-${Date.now()}` }],
      savedWriting: []
    };
  }

  const rawProjects = Array.isArray(obj.projects) ? (obj.projects as CarouselProject[]) : [];
  const rawWriting = Array.isArray(obj.savedWriting) ? (obj.savedWriting as SavedWritingItem[]) : [];
  const rawCalendar = Array.isArray(obj.calendarEntries)
    ? (obj.calendarEntries as CalendarEntry[])
    : undefined;
  const rawUserLibrary = Array.isArray(obj.userLibraryPosts)
    ? (obj.userLibraryPosts as ReadyPost[])
    : undefined;
  const rawContentBank = Array.isArray(obj.contentBankQuotes)
    ? (obj.contentBankQuotes as ContentBankQuote[])
    : undefined;
  const rawOverrides =
    obj.libraryPostOverrides &&
    typeof obj.libraryPostOverrides === 'object' &&
    !Array.isArray(obj.libraryPostOverrides)
      ? (obj.libraryPostOverrides as Record<string, Partial<ReadyPost>>)
      : undefined;

  if (
    rawProjects.length === 0 &&
    rawWriting.length === 0 &&
    !obj.settings &&
    (!rawCalendar || rawCalendar.length === 0) &&
    (!rawUserLibrary || rawUserLibrary.length === 0) &&
    (!rawContentBank || rawContentBank.length === 0) &&
    (!rawOverrides || Object.keys(rawOverrides).length === 0)
  ) {
    throw new Error('No posts, scripts, quotes, or settings were found in this backup file.');
  }

  return {
    projects: rawProjects.map((p, idx) => ({
      ...p,
      id: p.id || `restored-${Date.now()}-${idx}`
    })),
    savedWriting: rawWriting,
    settings: obj.settings as StudioSettings | undefined,
    calendarEntries: rawCalendar,
    userLibraryPosts: rawUserLibrary,
    libraryPostOverrides: rawOverrides,
    contentBankQuotes: rawContentBank
  };
}
