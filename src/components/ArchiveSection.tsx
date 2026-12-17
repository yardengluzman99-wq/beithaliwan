import React, { useMemo, useState } from 'react';
import { Search, ArrowUpLeft, ArrowUp } from 'lucide-react';
import { CANONICAL_SOURCES, EXAMPLES_20, type LiwanExample } from '../data/liwanArchive';
import { filterArchiveExamples } from '../utils/architectureMath';

interface ArchiveSectionProps {
  activeExampleId: number | null;
  onLoadExample: (example: LiwanExample) => void;
}

const REGIONS = ['all', 'ירושלים', 'השומרון ומרכז', 'הגליל והחוף', 'מישור החוף והדרום'] as const;

const PlanSchematicSVG: React.FC<{ ex: LiwanExample }> = ({ ex }) => {
  const is2 = ex.stories === 2;
  return (
    <svg width="146" height="92" viewBox="0 0 118 74" className="mx-auto" aria-hidden="true">
      <rect x="6" y="8" width="106" height="56" fill="#FBF9F4" stroke="#2C2218" strokeWidth="1.6" />
      <line x1="40" y1="8" x2="40" y2="64" stroke="#2C2218" strokeWidth="1.3" />
      <line x1="78" y1="8" x2="78" y2="64" stroke="#2C2218" strokeWidth="1.3" />
      <line x1="40" y1="29" x2="40" y2="43" stroke="#FBF9F4" strokeWidth="3.2" />
      <line x1="78" y1="29" x2="78" y2="43" stroke="#FBF9F4" strokeWidth="3.2" />
      <line x1="43" y1="64" x2="75" y2="64" stroke="#FBF9F4" strokeWidth="3.2" />
      <circle cx="53" cy="64" r="2.2" fill="#8E5B24" />
      <circle cx="65" cy="64" r="2.2" fill="#8E5B24" />
      <line x1="8" y1="10" x2="38" y2="62" stroke="#8E5B24" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="38" y1="10" x2="8" y2="62" stroke="#8E5B24" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="42" y1="10" x2="76" y2="62" stroke="#8E5B24" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="76" y1="10" x2="42" y2="62" stroke="#8E5B24" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="80" y1="10" x2="110" y2="62" stroke="#8E5B24" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2,2" />
      <line x1="110" y1="10" x2="80" y2="62" stroke="#8E5B24" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2,2" />
      {is2 && <rect x="84" y="64" width="24" height="6" fill="none" stroke="#6B5D4D" strokeWidth="1" />}
    </svg>
  );
};

const SectionSchematicSVG: React.FC<{ ex: LiwanExample }> = ({ ex }) => {
  const is2 = ex.stories === 2;
  const isTile = ex.roof === 'tile';
  const yTop = is2 ? 20 : 32;
  return (
    <svg width="146" height="92" viewBox="0 0 118 74" className="mx-auto" aria-hidden="true">
      <line x1="4" y1="66" x2="114" y2="66" stroke="#7A6A57" strokeWidth="1.3" />
      <rect x="10" y={yTop} width="98" height={66 - yTop} fill="#FBF9F4" stroke="#2C2218" strokeWidth="1.5" />
      <line x1="41" y1={yTop} x2="41" y2="66" stroke="#2C2218" strokeWidth="1.1" />
      <line x1="77" y1={yTop} x2="77" y2="66" stroke="#2C2218" strokeWidth="1.1" />
      {is2 && <line x1="10" y1="44" x2="108" y2="44" stroke="#2C2218" strokeWidth="1.5" />}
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
        <line x1="10" y1={yTop - 4} x2="108" y2={yTop - 4} stroke="#2C2218" strokeWidth="1.7" />
      )}
    </svg>
  );
};

export const ArchiveSection: React.FC<ArchiveSectionProps> = ({
  activeExampleId,
  onLoadExample,
}) => {
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExamples = useMemo(
    () => filterArchiveExamples(EXAMPLES_20, searchQuery, regionFilter),
    [searchQuery, regionFilter]
  );

  return (
    <div className="space-y-28 sm:space-y-32 pt-20 sm:pt-28">
      {/* Section: 20 Documented Examples — Spacious Full-Width Editorial Rows */}
      <section id="examples" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <div className="text-sm font-medium text-[#8E5B24] mb-2">
              מאגר אדריכלי היסטורי · 20 בתים מתועדים
            </div>
            <h2 className="font-ornate text-4xl sm:text-5xl lg:text-6xl font-bold text-[#231C15] leading-[1.08]">
              בתים מתועדים מערים וכפרים
            </h2>
            <p className="text-base sm:text-lg text-[#5C4E3E] mt-3 max-w-2xl leading-relaxed">
              בחר כל דוגמה מהארכיון כדי לטעון את המידות, הקומות ושיטת הקירוי שלה ישירות אל המודל
              התלת־ממדי.
            </p>
          </div>

          <div className="font-arab text-2xl sm:text-3xl text-[#8E5B24]">أمثلة موثقة</div>
        </div>

        {/* Clean Unboxed Filter Tabs & Search */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DED3C0] pb-5 mb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegionFilter(r)}
                className={`px-4 py-2 text-xs sm:text-sm rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                  regionFilter === r
                    ? 'bg-[#231C15] text-[#FBF9F4] font-medium'
                    : 'text-[#5C4E3E] hover:text-[#231C15] hover:bg-[#EFE9DC]'
                }`}
              >
                {r === 'all' ? 'כל האזורים (20)' : r}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#857562] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="חיפוש לפי שם או עיר..."
              aria-label="חיפוש דוגמאות בארכיון"
              className="w-full bg-[#FBF9F4] border border-[#E2D8C5] rounded-full pr-10 pl-4 py-2 text-sm text-[#231C15] placeholder:text-[#857562] focus:outline-none focus:border-[#8E5B24]"
            />
          </div>
        </div>

        {/* Spacious Editorial Horizontal Archive Rows */}
        {filteredExamples.length === 0 ? (
          <div className="text-center py-20 text-base text-[#6B5D4D]">
            לא נמצאו דוגמאות התואמות לחיפוש הנוכחי.
          </div>
        ) : (
          <div className="divide-y divide-[#DED3C0]">
            {filteredExamples.map((ex) => {
              const isSelected = activeExampleId === ex.id;
              return (
                <article
                  key={ex.id}
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 py-10 sm:py-12 items-center transition-colors ${
                    isSelected ? 'bg-[#FBF9F4]/90 px-5 sm:px-7 -mx-5 sm:-mx-7 rounded-2xl ring-1 ring-[#8E5B24]/45' : ''
                  }`}
                >
                  {/* Right: Monumental Title, Arabic Name, Location & Dimensions */}
                  <div className="lg:col-span-4 space-y-2">
                    <div className="text-xs sm:text-sm text-[#8E5B24] font-medium flex flex-wrap items-center gap-2">
                      <span>{ex.loc}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ex.stories} קומות</span>
                      <span aria-hidden="true">·</span>
                      <span>{ex.roof === 'tile' ? 'רעפי מרסיי' : 'גג שטוח'}</span>
                    </div>

                    <h3 className="font-ornate text-2xl sm:text-3xl font-bold text-[#231C15] leading-snug">
                      {ex.id}. {ex.name}
                    </h3>

                    <div className="font-arab text-xl text-[#8E5B24]">{ex.arabName}</div>

                    <div
                      dir="ltr"
                      className="pt-1 text-xs sm:text-sm font-mono-tech text-[#7A6A57] flex flex-wrap items-center gap-2"
                    >
                      <span>W {ex.w.toFixed(1)}m</span>
                      <span aria-hidden="true">·</span>
                      <span>D {ex.d.toFixed(1)}m</span>
                      <span aria-hidden="true">·</span>
                      <span>H {ex.h.toFixed(1)}m</span>
                      <span aria-hidden="true">·</span>
                      <span>T {ex.wall.toFixed(2)}m</span>
                    </div>
                  </div>

                  {/* Center: Rich Description & Actions */}
                  <div className="lg:col-span-4 space-y-5">
                    <p className="text-base sm:text-lg leading-relaxed text-[#463A2D]">{ex.desc}</p>

                    <div className="flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        onClick={() => onLoadExample(ex)}
                        className="inline-flex items-center gap-2 py-2.5 px-5 bg-[#8E5B24] hover:bg-[#76491A] text-[#FBF9F4] text-sm font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ArrowUp className="w-4 h-4" />
                        <span>טען למודל</span>
                      </button>

                      <a
                        href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
                          `${ex.name} ${ex.loc}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-[#5C4E3E] hover:text-[#231C15] transition-colors whitespace-nowrap"
                      >
                        <span>תמונות היסטוריות</span>
                        <ArrowUpLeft className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Left: Large Architectural Floorplan & Section Schematics */}
                  <div className="lg:col-span-4 bg-[#EFE9DC]/70 rounded-2xl p-5 grid grid-cols-2 gap-4 items-center">
                    <div className="text-center">
                      <PlanSchematicSVG ex={ex} />
                      <span className="block text-xs text-[#6B5D4D] mt-2">
                        תוכנית
                      </span>
                    </div>
                    <div className="text-center">
                      <SectionSchematicSVG ex={ex} />
                      <span className="block text-xs text-[#6B5D4D] mt-2">
                        חתך וקירוי
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section: Canonical Sources (Spacious Editorial Bibliography) */}
      <section id="sources" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <div className="text-sm font-medium text-[#8E5B24] mb-2">
              ביבליוגרפיה מדעית · עברית, אנגלית, ערבית וגרמנית
            </div>
            <h2 className="font-ornate text-4xl sm:text-5xl font-bold text-[#231C15] leading-[1.1]">
              מקורות מחקר קאנוניים
            </h2>
          </div>

          <div className="font-arab text-2xl sm:text-3xl text-[#8E5B24]">المراجع المعمارية</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          {CANONICAL_SOURCES.map((src) => (
            <article key={src.id} className="border-t border-[#DED3C0] pt-6">
              <div className="text-xs sm:text-sm text-[#8E5B24] font-medium flex items-center gap-2 mb-1.5">
                <span>{src.lang}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tech">{src.year}</span>
              </div>
              <h3 className="font-ornate text-xl sm:text-2xl font-bold text-[#231C15] leading-snug">
                {src.title}
              </h3>
              <div className="text-sm text-[#7A6A57] mt-1 font-arab-scholar">{src.subtitle}</div>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#463A2D]">{src.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
