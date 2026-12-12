import React, { useState } from 'react';
import {
  ChevronDown,
  BookOpen,
  FileText,
  Copy,
  Sparkles,
  Quote
} from 'lucide-react';

type SectionId = 'library' | 'writing' | 'copy' | 'planning';

export const StudioInfoAccordion: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SectionId>('library');
  const [openKey, setOpenKey] = useState<string>('lib-1');

  const toggle = (key: string) => {
    setOpenKey((prev) => (prev === key ? '' : key));
  };

  const tabs: Array<{ id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'library', label: 'Content Library', icon: BookOpen },
    { id: 'writing', label: 'Write & AI', icon: FileText },
    { id: 'copy', label: '1-Tap Copy', icon: Copy },
    { id: 'planning', label: 'Repurpose & Bank', icon: Quote }
  ];

  const itemsByTab: Record<SectionId, Array<{ id: string; title: string; body: string }>> = {
    library: [
      {
        id: 'lib-1',
        title: 'Ready Posts, Singapore Calendar & Imported Drafts',
        body: 'Browse curated Wonder Pads carousels, single posts, question posters, and the 66-post Singapore Calendar series. Filter by topic or format, mark posts as Posted, archive completed pieces, or tap any post to open it straight into Write.'
      },
      {
        id: 'lib-2',
        title: 'Bulk Importing Your Own Drafts',
        body: 'Use + Add in the Library to paste plain text, structured # Title / ## Headline notes, or JSON batches. You can undo your last import anytime or back everything up as JSON.'
      }
    ],
    writing: [
      {
        id: 'wri-1',
        title: 'Script (# & ## Marked) + Caption & Tags Tabs',
        body: 'Edit your whole post script in one clean editor with # headings and ## subheadings, and switch to Caption & Tags anytime without scrolling.'
      },
      {
        id: 'wri-2',
        title: 'Targeted AI Part Rewrite & Viral Hooks AI',
        body: 'Use Rewrite Part to paste or highlight just one line or section and regenerate only that part with tone presets. Use Hooks AI to swap in fresh opening hooks, or Generate AI to structure rough notes into a full script.'
      }
    ],
    copy: [
      {
        id: 'cpy-1',
        title: '1-Tap Copy Script & Copy Caption',
        body: 'Tap Copy Script for clean, marker-free plain text ready to paste anywhere, or Copy Caption to grab your caption and hashtags in one tap.'
      },
      {
        id: 'cpy-2',
        title: 'More Tools in the Post Menu (☰)',
        body: 'Open the Menu button next to the post title to copy Script + Caption together, copy the raw # marked version, save to Projects, or send to Repurpose.'
      }
    ],
    planning: [
      {
        id: 'pln-1',
        title: 'Multi-Platform Repurpose & Content Bank',
        body: 'Turn one product angle or story into Instagram captions, carousels, TikTok hooks/scripts, Stories, and Facebook posts, or browse and copy one-liners and FAQs from your Content Bank.'
      },
      {
        id: 'pln-2',
        title: 'Saved Scripts & Full JSON Backup',
        body: 'Save any Write script to your project list, and download a full JSON backup of all your posts, scripts, and settings anytime under Settings.'
      }
    ]
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E8D5E1] shadow-xs overflow-hidden text-[#361929]">
      <div className="p-5 border-b border-[#F2E4EC] bg-[#FAF0F5]/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#7A2359] flex items-center justify-center text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black tracking-tight text-[#361929]">
              Wonder Pads Studio Guide
            </h3>
            <p className="text-xs font-medium text-[#7A6170]">
              Quick tips for writing, organizing, and copying your posts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  setOpenKey(itemsByTab[t.id][0]?.id || '');
                }}
                className={`h-9 px-3 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#7A2359] text-white'
                    : 'bg-white text-[#5C3A4F] hover:bg-[#FAF0F5] border border-[#E8D5E1]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-5 space-y-2.5">
        {itemsByTab[activeTab].map((item) => {
          const isOpen = openKey === item.id;
          return (
            <div key={item.id} className="border border-[#E8D5E1] rounded-2xl overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => toggle(item.id)}
                className="w-full px-4 py-3.5 bg-[#FAF0F5]/50 hover:bg-[#FAF0F5] flex items-center justify-between text-left transition cursor-pointer"
              >
                <span className="text-xs font-extrabold text-[#361929]">{item.title}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#7A6170] transition-transform ${
                    isOpen ? 'rotate-180 text-[#7A2359]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="p-4 text-xs text-[#5C3A4F] leading-relaxed border-t border-[#F2E4EC]">
                  {item.body}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
