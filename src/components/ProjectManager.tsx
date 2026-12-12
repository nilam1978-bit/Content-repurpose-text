import React, { useState, useEffect } from 'react';
import { FolderOpen, Plus, Trash2, X, FileText, Sparkles } from 'lucide-react';
import { CarouselProject, SavedWritingItem } from '../types';
import {
  loadProjects,
  saveProjects,
  loadSavedWriting,
  saveSavedWriting
} from '../utils/studioStorage';

interface ProjectManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: CarouselProject;
  onLoadProject: (project: CarouselProject) => void;
  onSaveCurrentProject: () => void;
  onLoadWritingToWrite?: (item: SavedWritingItem) => void;
}

export const ProjectManager: React.FC<ProjectManagerProps> = ({
  isOpen,
  onClose,
  currentProject,
  onLoadProject,
  onSaveCurrentProject,
  onLoadWritingToWrite
}) => {
  const [tab, setTab] = useState<'scripts' | 'writing'>('scripts');
  const [projects, setProjects] = useState<CarouselProject[]>([]);
  const [writing, setWriting] = useState<SavedWritingItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      setProjects(loadProjects());
      setWriting(loadSavedWriting());
    }
  }, [isOpen]);

  const handleSave = () => {
    onSaveCurrentProject();
    setProjects(loadProjects());
  };

  const handleDeleteProject = (id: string) => {
    const updated = projects.filter((p) => p.id !== id);
    setProjects(updated);
    saveProjects(updated);
  };

  const handleDeleteWriting = (id: string) => {
    const updated = writing.filter((w) => w.id !== id);
    setWriting(updated);
    saveSavedWriting(updated);
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#1F0E18]/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[#E8D5E1] rounded-3xl w-full max-w-lg p-5 sm:p-6 text-[#361929] shadow-2xl space-y-4 max-h-[88vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F2E4EC] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FAF0F5] border border-[#E8D5E1] flex items-center justify-center text-[#7A2359]">
              <FolderOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-base text-[#361929]">Saved Projects &amp; Writing</h3>
              <p className="text-[11px] font-medium text-[#7A6170]">
                Reopen saved scripts or past AI Repurpose / Launch Pack runs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-[#7A6170] hover:text-[#361929] hover:bg-[#FAF0F5] flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('scripts')}
            className={`h-9 px-3.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer ${
              tab === 'scripts'
                ? 'bg-[#7A2359] text-white'
                : 'bg-[#FAF0F5] text-[#5C3A4F] hover:bg-[#F3DFEC]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Saved Scripts ({projects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('writing')}
            className={`h-9 px-3.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer ${
              tab === 'writing'
                ? 'bg-[#7A2359] text-white'
                : 'bg-[#FAF0F5] text-[#5C3A4F] hover:bg-[#F3DFEC]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Runs ({writing.length})</span>
          </button>
        </div>

        {tab === 'scripts' ? (
          <>
            <button
              type="button"
              onClick={handleSave}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl text-xs font-extrabold bg-[#7A2359] hover:bg-[#5E1A44] text-white shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Save Current Script to Projects</span>
            </button>

            <div className="space-y-2 overflow-y-auto pr-1 flex-1">
              {projects.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#7A6170] border border-dashed border-[#E8D5E1] rounded-2xl bg-[#FAF0F5]/50">
                  No saved scripts yet. Click above to save your current outline.
                </div>
              ) : (
                projects.map((proj) => {
                  const isCurrent = proj.id === currentProject.id;
                  return (
                    <div
                      key={proj.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition ${
                        isCurrent
                          ? 'bg-[#FAF0F5] border-[#7A2359]/60 shadow-xs'
                          : 'bg-white border-[#E8D5E1] hover:border-[#C574A9]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onLoadProject(proj);
                          onClose();
                        }}
                        className="flex-1 text-left cursor-pointer"
                      >
                        <div className="text-xs font-extrabold text-[#361929] line-clamp-1">
                          {proj.title || 'Untitled Script'}
                        </div>
                        <div className="text-[11px] text-[#7A6170] mt-0.5">
                          {proj.slides.length} slides • Updated{' '}
                          {new Date(proj.updatedAt || proj.createdAt).toLocaleDateString()}
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isCurrent && (
                          <span className="text-[10px] font-extrabold text-[#7A2359] bg-white border border-[#E8D5E1] px-2 py-0.5 rounded-lg">
                            Active
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj.id)}
                          className="w-8 h-8 rounded-xl text-[#8E6F80] hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition cursor-pointer"
                          title="Delete saved script"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <div className="space-y-2 overflow-y-auto pr-1 flex-1">
            {writing.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#7A6170] border border-dashed border-[#E8D5E1] rounded-2xl bg-[#FAF0F5]/50">
                No saved Repurpose or Launch Pack runs yet.
              </div>
            ) : (
              writing.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border border-[#E8D5E1] bg-white flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onLoadWritingToWrite?.(item);
                      onClose();
                    }}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="text-xs font-extrabold text-[#361929] line-clamp-1">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#7A6170] mt-0.5">
                      {item.kind === 'launch' ? 'Launch Pack' : 'Repurpose Run'} •{' '}
                      {new Date(item.ts).toLocaleDateString()}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteWriting(item.id)}
                    className="w-8 h-8 rounded-xl text-[#8E6F80] hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition cursor-pointer"
                    title="Delete entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
