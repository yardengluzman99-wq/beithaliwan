import React, { useMemo, useState } from 'react';
import { X, Search, ArrowUpLeft, Building2, BookMarked } from 'lucide-react';
import { CANONICAL_SOURCES, EXAMPLES_20, type LiwanExample } from '../data/liwanArchive';
import { filterArchiveExamples } from '../utils/architectureMath';

interface ArchiveModalProps {
  open: boolean;
  onClose: () => void;
  onLoadExample: (example: LiwanExample) => void;
}

const REGIONS = ['all', 'ירושלים', 'השומרון ומרכז', 'הגליל והחוף', 'מישור החוף והדרום'] as const;

const PlanSchematicSVG: React.FC<{ ex: LiwanExample }> = ({ ex }) => {
  const is2 = ex.stories === 2;
  return (
    <svg width="118" height="74" viewBox="0 0 118 74" className="mx-auto" aria-hidden="true">
      <rect x="6" y="8" width="106" height="56" fill="#FBF9F4" stroke="#2C2218" strokeWidth="1.8" />
      <line x1="40" y1="8" x2="40" y2="64" stroke="#2C2218" strokeWidth="1.4" />
      <line x1="78" y1="8" x2="78" y2="64" stroke="#2C2218" strokeWidth="1.4" />
      {/* Interior door openings */}
      <line x1="40" y1="29" x2="40" y2="43" stroke="#FBF9F4" strokeWidth="3.2" />
      <line x1="78" y1="29" x2="78" y2="43" stroke="#FBF9F4" strokeWidth="3.2" />
      {/* Triple arch entrance & columns */}
      <line x1="43" y1="64" x2="75" y2="64" stroke="#FBF9F4" strokeWidth="3.2" />
      <circle cx="53" cy="64" r="2.2" fill="#8E5B24" />
      <circle cx="65" cy="64" r="2.2" fill="#8E5B24" />
      {/* Groin vault diagonals */}
      <line x1="8" y1="10" x2="38" y2="62" stroke="#8E5B24" strokeOpacity="0.5" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="38" y1="10" x2="8" y2="62" stroke="#8E5B24" strokeOpacity="0.5" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="42" y1="10" x2="76" y2="62" stroke="#8E5B24" strokeOpacity="0.5" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="76" y1="10" x2="42" y2="62" stroke="#8E5B24" strokeOpacity="0.5" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="80" y1="10" x2="110" y2="62" stroke="#8E5B24" strokeOpacity="0.5" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="110" y1="10" x2="80" y2="62" stroke="#8E5B24" strokeOpacity="0.5" strokeWidth="0.9" strokeDasharray="2,2" />
      {is2 && <rect x="84" y="64" width="24" height="6" fill="none" stroke="#6B5D4D" strokeWidth="1" />}
    </svg>
  );
};

const SectionSchematicSVG: React.FC<{ ex: LiwanExample }> = ({ ex }) => {
  const is2 = ex.stories === 2;
  const isTile = ex.roof === 'tile';
  const yTop = is2 ? 20 : 32;
  return (
    <svg width="118" height="74" viewBox="0 0 118 74" className="mx-auto" aria-hidden="true">
      <line x1="4" y1="66" x2="114" y2="66" stroke="#7A6A57" strokeWidth="1.4" />
      <rect x="10" y={yTop} width="98" height={66 - yTop} fill="#FBF9F4" stroke="#2C2218" strokeWidth="1.6" />
      <line x1="41" y1={yTop} x2="41" y2="66" stroke="#2C2218" strokeWidth="1.2" />
      <line x1="77" y1={yTop} x2="77" y2="66" stroke="#2C2218" strokeWidth="1.2" />
      {is2 && <line x1="10" y1="44" x2="108" y2="44" stroke="#2C2218" strokeWidth="1.6" />}
      {/* Cross-vault profiles */}
      <path d={`M13 ${yTop + 14} Q25 ${yTop + 1} 38 ${yTop + 14}`} fill="none" stroke="#8E5B24" strokeWidth="1.25" />
      <path d={`M44 ${yTop + 14} Q59 ${yTop + 1} 74 ${yTop + 14}`} fill="none" stroke="#8E5B24" strokeWidth="1.25" />
      <path d={`M80 ${yTop + 14} Q92 ${yTop + 1} 105 ${yTop + 14}`} fill="none" stroke="#8E5B24" strokeWidth="1.25" />
      {isTile ? (
        <polygon
          points={`7,${yTop} 59,${yTop - 13} 111,${yTop}`}
          fill="rgba(158,71,45,0.22)"
          stroke="#9E472D"
          strokeWidth="1.4"
        />
      ) : (
        <line x1="10" y1={yTop - 4} x2="108" y2={yTop - 4} stroke="#2C2218" strokeWidth="1.8" />
      )}
    </svg>
  );
};

export const ArchiveModal: React.FC<ArchiveModalProps> = ({ open, onClose, onLoadExample }) => {
  const [activeTab, setActiveTab] = useState<'examples' | 'sources'>('examples');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExamples = useMemo(
    () => filterArchiveExamples(EXAMPLES_20, searchQuery, regionFilter),
    [searchQuery, regionFilter]
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ארכיון מחקר אדריכלי"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231C15]/45 p-4"
    >
      <div className="flex flex-col w-full max-w-6xl max-h-[90vh] bg-[#F7F3EA] border border-[#8E5B24]/45 rounded-sm shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#FBF9F4] border-b border-[#D8CEBC]">
          <div>
            <h2 className="font-ornate text-2xl font-bold text-[#231C15]">
              ארכיון מחקר: ספרות קאנונית ו-20 מבנים מתועדים
            </h2>
            <p className="text-xs text-[#6B5D4D] mt-0.5">
              תוכניות, חתכים מדידים ונתוני פרופורציה להזנה ישירה למודל התלת-ממדי
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור ארכיון מחקר"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#EFE9DC] hover:bg-[#E5DEC9] text-[#231C15] border border-[#D8CEBC] rounded-sm transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>סגור</span>
          </button>
        </div>

        {/* Navigation Tabs & Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-[#EFE9DC] border-b border-[#D8CEBC]">
          <div className="flex items-center gap-1 bg-[#FBF9F4] p-1 rounded-sm border border-[#D8CEBC]">
            <button
              type="button"
              onClick={() => setActiveTab('examples')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'examples'
                  ? 'bg-[#8E5B24] text-[#FBF9F4]'
                  : 'text-[#5C4E3E] hover:text-[#231C15]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>20 דוגמאות מתועדות</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sources')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'sources'
                  ? 'bg-[#8E5B24] text-[#FBF9F4]'
                  : 'text-[#5C4E3E] hover:text-[#231C15]'
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>טקסטים קאנוניים (עברית · אנגלית · ערבית)</span>
            </button>
          </div>

          {activeTab === 'examples' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 flex-wrap">
                {REGIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegionFilter(r)}
                    className={`px-2.5 py-1 text-xs rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                      regionFilter === r
                        ? 'bg-[#FBF9F4] text-[#6D4418] border border-[#8E5B24]/50 font-semibold'
                        : 'text-[#5C4E3E] hover:text-[#231C15] border border-transparent'
                    }`}
                  >
                    {r === 'all' ? 'כל האזורים' : r}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#857562] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="חיפוש מבנה או עיר..."
                  aria-label="חיפוש דוגמאות בארכיון"
                  className="bg-[#FBF9F4] border border-[#D8CEBC] rounded-sm pr-8 pl-3 py-1.5 text-xs text-[#231C15] placeholder:text-[#857562] focus:outline-none focus:border-[#8E5B24] w-48"
                />
              </div>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'examples' ? (
            filteredExamples.length === 0 ? (
              <div className="text-center py-14 text-sm text-[#6B5D4D]">
                לא נמצאו דוגמאות התואמות לחיפוש הנוכחי.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredExamples.map((ex) => (
                  <article
                    key={ex.id}
                    className="flex flex-col justify-between gap-3 bg-[#FBF9F4] border border-[#D8CEBC] rounded-sm p-4 shadow-xs"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-ornate text-lg font-bold text-[#231C15] leading-snug">
                          {ex.id}. {ex.name}
                        </h3>
                      </div>
                      <div className="font-arab text-sm text-[#8E5B24] mt-0.5">{ex.arabName}</div>
                      <div className="mt-1.5 text-xs text-[#6B5D4D] flex flex-wrap items-center gap-1.5">
                        <span>{ex.loc}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ex.stories} קומות</span>
                        <span aria-hidden="true">·</span>
                        <span>{ex.roof === 'tile' ? 'רעפי מרסיי' : 'גג שטוח'}</span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#4E4133]">{ex.desc}</p>
                    </div>

                    <div>
                      <div className="grid grid-cols-2 gap-2 bg-[#F3EDE0] border border-[#E2D8C5] rounded-sm p-2.5 mb-2.5">
                        <div className="text-center">
                          <PlanSchematicSVG ex={ex} />
                          <span className="block text-[10px] text-[#6B5D4D] mt-1">תוכנית (ליוואן + ג׳נבין)</span>
                        </div>
                        <div className="text-center">
                          <SectionSchematicSVG ex={ex} />
                          <span className="block text-[10px] text-[#6B5D4D] mt-1">חתך (קמרונות + קירוי)</span>
                        </div>
                      </div>

                      <div dir="ltr" className="flex items-center justify-between text-[11px] font-mono-tech text-[#5C4E3E] mb-3 px-1">
                        <span>W:{ex.w.toFixed(1)}m</span>
                        <span>D:{ex.d.toFixed(1)}m</span>
                        <span>H:{ex.h.toFixed(1)}m</span>
                        <span>T:{ex.wall.toFixed(2)}m</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadExample(ex)}
                          className="flex-1 py-2 px-3 bg-[#8E5B24] hover:bg-[#76491A] text-[#FBF9F4] text-xs font-semibold rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                        >
                          טען פרופורציות למודל
                        </button>
                        <a
                          href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
                            `${ex.name} ${ex.loc}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 py-2 px-3 bg-[#EFE9DC] hover:bg-[#E5DEC9] text-[#231C15] border border-[#D8CEBC] text-xs rounded-sm transition-colors whitespace-nowrap"
                        >
                          <span>תמונות</span>
                          <ArrowUpLeft className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CANONICAL_SOURCES.map((src) => (
                <article
                  key={src.id}
                  className="bg-[#FBF9F4] border border-[#D8CEBC] rounded-sm p-5 shadow-xs"
                >
                  <div className="text-xs text-[#8E5B24] font-semibold flex items-center gap-2 mb-1.5">
                    <span>{src.lang}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tech">{src.year}</span>
                  </div>
                  <h3 className="font-ornate text-lg font-bold text-[#231C15] leading-snug">
                    {src.title}
                  </h3>
                  <div className="text-xs text-[#6B5D4D] mt-1 font-arab-scholar">{src.subtitle}</div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4E4133]">{src.desc}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
