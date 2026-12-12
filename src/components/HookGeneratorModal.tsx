import React, { useState } from 'react';
import { Sparkles, X, Check, RefreshCw } from 'lucide-react';

interface HookGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  hooks: string[];
  currentHook: string;
  onSelectHook: (hook: string) => void;
  onRegenerateHooks: () => void;
  isLoading: boolean;
}

export const HookGeneratorModal: React.FC<HookGeneratorModalProps> = ({
  isOpen,
  onClose,
  hooks,
  currentHook,
  onSelectHook,
  onRegenerateHooks,
  isLoading
}) => {
  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg p-6 text-slate-900 shadow-2xl space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-lg text-slate-800">AI Viral Hook Generator</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Slide 1 hook headlines determine whether users swipe through your carousel or scroll past. Pick the most compelling option:
        </p>

        {/* Hook Variations List */}
        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {hooks.map((hook, idx) => {
            const isSelected = currentHook === hook;
            return (
              <button
                key={idx}
                onClick={() => {
                  onSelectHook(hook);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-900 ring-2 ring-indigo-500/20 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-100/80 px-2.5 py-0.5 rounded-lg">
                    #{idx + 1}
                  </span>
                  <span className="text-sm font-bold leading-snug">{hook}</span>
                </div>
                {isSelected && <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Footer buttons */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <button
            onClick={onRegenerateHooks}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Generate New Ideas</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-100 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
