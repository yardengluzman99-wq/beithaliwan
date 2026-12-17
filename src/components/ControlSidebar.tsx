import React from 'react';
import {
  Layers,
  SlidersHorizontal,
  Eye,
  Compass,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  calculateLiwanMetrics,
  type LayerKey,
  type LiwanParams,
  type ViewMode,
} from '../utils/architectureMath';

interface ControlSidebarProps {
  params: LiwanParams;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onViewChange: (view: ViewMode) => void;
  onNumericParamChange: (key: 'liwanW' | 'depth' | 'height' | 'wallT' | 'explode', value: number) => void;
  onStoriesChange: (stories: 1 | 2) => void;
  onRoofTypeChange: (roofType: 'flat' | 'tile') => void;
  onLayerToggle: (layer: LayerKey) => void;
}

const VIEW_OPTIONS: { id: ViewMode; label: string; fullSpan?: boolean }[] = [
  { id: '3d', label: 'תלת-ממד חופשי' },
  { id: 'plan', label: 'תוכנית (חתך אופקי)' },
  { id: 'secA', label: 'חתך אורך A-A' },
  { id: 'secB', label: 'חתך רוחב B-B' },
  { id: 'elev', label: 'חזית ראשית · שלוש הקשתות', fullSpan: true },
];

const LAYER_OPTIONS: { key: LayerKey; label: string }[] = [
  { key: 'roof', label: 'גג / רעפים' },
  { key: 'vaults', label: 'קמרונות צולבים' },
  { key: 'arcade', label: 'חזית 3 הקשתות' },
  { key: 'walls', label: 'קירות אבן דבש' },
  { key: 'ground', label: 'מסד ודרג חוץ' },
  { key: 'site', label: 'חצר (חוש) ועצים' },
];

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  params,
  collapsed,
  onToggleCollapse,
  onViewChange,
  onNumericParamChange,
  onStoriesChange,
  onRoofTypeChange,
  onLayerToggle,
}) => {
  const metrics = calculateLiwanMetrics(params);

  if (collapsed) {
    return (
      <aside className="hidden lg:flex flex-col items-center py-4 px-2 bg-[#FBF9F4] border-l border-[#D8CEBC] shrink-0">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="פתח סרגל בקרה אדריכלי"
          className="p-2 rounded-sm bg-[#EFE9DC] border border-[#D8CEBC] text-[#8E5B24] hover:bg-[#E5DEC9] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-full lg:w-[348px] bg-[#FBF9F4] border-t lg:border-t-0 lg:border-l border-[#D8CEBC] flex flex-col lg:h-full shrink-0">
      {/* Sidebar Top Header */}
      <div className="px-4 py-2.5 flex items-center justify-between border-b border-[#E5DEC9] shrink-0">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#8E5B24]" />
          <span className="font-ornate text-base font-bold text-[#231C15]">
            לוח תכנון פרמטרי
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="כווץ סרגל בקרה"
          className="hidden lg:inline-flex p-1.5 rounded-sm text-[#7A6A57] hover:text-[#231C15] hover:bg-[#EFE9DC] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Controls */}
      <div className="lg:flex-1 lg:overflow-y-auto divide-y divide-[#E5DEC9]">
        {/* Section 1: Views, Plans & Sections */}
        <section className="px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-ornate text-sm font-bold text-[#231C15] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#8E5B24]" />
              <span>מבטים, תוכנית וחתכים</span>
            </h2>
            <span className="font-arab text-sm text-[#8E5B24]">المساقط</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {VIEW_OPTIONS.map((v) => {
              const active = params.viewMode === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onViewChange(v.id)}
                  className={`px-2 py-1.5 text-xs font-medium rounded-sm border transition-colors text-center cursor-pointer whitespace-nowrap ${
                    v.fullSpan ? 'col-span-2' : ''
                  } ${
                    active
                      ? 'bg-[#8E5B24] text-[#FBF9F4] border-[#8E5B24] font-semibold shadow-xs'
                      : 'bg-[#F4EFE4] text-[#4E4133] border-[#D8CEBC] hover:bg-[#EAE1CF] hover:text-[#231C15]'
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Structural Exploded Assembly */}
        <section className="px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-ornate text-sm font-bold text-[#231C15] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#8E5B24]" />
              <span>פירוק והרכבה מבנית</span>
            </h2>
            <span className="font-arab text-sm text-[#8E5B24]">التفكيك</span>
          </div>

          <div className="mb-2.5">
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="sldExplode" className="text-[#5C4E3E]">
                פיצוץ אקסונומטרי (Explode)
              </label>
              <span dir="ltr" className="font-mono-tech text-xs font-semibold text-[#7A4B1A]">
                {params.explode}%
              </span>
            </div>
            <input
              id="sldExplode"
              type="range"
              min={0}
              max={100}
              step={1}
              value={params.explode}
              onChange={(e) => onNumericParamChange('explode', Number(e.target.value))}
              className="arch-slider"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {LAYER_OPTIONS.map((layer) => {
              const checked = params.layers[layer.key];
              return (
                <label
                  key={layer.key}
                  className={`flex items-center gap-1.5 px-2 py-1 text-[11px] rounded-sm border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[#F4EFE4] text-[#231C15] border-[#D8CEBC]'
                      : 'bg-[#FBF9F4] text-[#8E7E6A] border-[#E8E0D0]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onLayerToggle(layer.key)}
                    className="accent-[#8E5B24] w-3.5 h-3.5 cursor-pointer"
                  />
                  <span className="truncate">{layer.label}</span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Section 3: Parametric Architectural Proportions */}
        <section className="px-4 py-3 space-y-2">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-ornate text-sm font-bold text-[#231C15] flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#8E5B24]" />
              <span>פרופורציות ומידות המבנה</span>
            </h2>
            <span className="font-arab text-sm text-[#8E5B24]">النسب</span>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-0.5">
              <label htmlFor="sldWidth" className="text-[#5C4E3E]">
                רוחב הליוואן המרכזי (W)
              </label>
              <span dir="ltr" className="font-mono-tech text-[#7A4B1A] font-semibold">
                {params.liwanW.toFixed(2)} m
              </span>
            </div>
            <input
              id="sldWidth"
              type="range"
              min={3.6}
              max={5.8}
              step={0.1}
              value={params.liwanW}
              onChange={(e) => onNumericParamChange('liwanW', parseFloat(e.target.value))}
              className="arch-slider"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-0.5">
              <label htmlFor="sldDepth" className="text-[#5C4E3E]">
                עומק הבית והאולם (D)
              </label>
              <span dir="ltr" className="font-mono-tech text-[#7A4B1A] font-semibold">
                {params.depth.toFixed(2)} m
              </span>
            </div>
            <input
              id="sldDepth"
              type="range"
              min={6.0}
              max={10.2}
              step={0.2}
              value={params.depth}
              onChange={(e) => onNumericParamChange('depth', parseFloat(e.target.value))}
              className="arch-slider"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-0.5">
              <label htmlFor="sldHeight" className="text-[#5C4E3E]">
                גובה תקרה וקמרונות (H)
              </label>
              <span dir="ltr" className="font-mono-tech text-[#7A4B1A] font-semibold">
                {params.height.toFixed(2)} m
              </span>
            </div>
            <input
              id="sldHeight"
              type="range"
              min={3.5}
              max={5.6}
              step={0.1}
              value={params.height}
              onChange={(e) => onNumericParamChange('height', parseFloat(e.target.value))}
              className="arch-slider"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-0.5">
              <label htmlFor="sldWall" className="text-[#5C4E3E]">
                עובי קירות אבן דבש (T)
              </label>
              <span dir="ltr" className="font-mono-tech text-[#7A4B1A] font-semibold">
                {params.wallT.toFixed(2)} m
              </span>
            </div>
            <input
              id="sldWall"
              type="range"
              min={0.5}
              max={1.0}
              step={0.05}
              value={params.wallT}
              onChange={(e) => onNumericParamChange('wallT', parseFloat(e.target.value))}
              className="arch-slider"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <div className="text-[11px] text-[#7A6A57] mb-1">קומות:</div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => onStoriesChange(1)}
                  className={`px-1.5 py-1.5 text-[11px] rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                    params.stories === 1
                      ? 'bg-[#E8DBC2] text-[#5F3912] border-[#8E5B24]/60 font-semibold'
                      : 'bg-[#F7F3EA] text-[#6B5D4D] border-[#D8CEBC] hover:text-[#231C15]'
                  }`}
                >
                  1 (מסטבה)
                </button>
                <button
                  type="button"
                  onClick={() => onStoriesChange(2)}
                  className={`px-1.5 py-1.5 text-[11px] rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                    params.stories === 2
                      ? 'bg-[#E8DBC2] text-[#5F3912] border-[#8E5B24]/60 font-semibold'
                      : 'bg-[#F7F3EA] text-[#6B5D4D] border-[#D8CEBC] hover:text-[#231C15]'
                  }`}
                >
                  2 + דרג
                </button>
              </div>
            </div>

            <div>
              <div className="text-[11px] text-[#7A6A57] mb-1">קירוי:</div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => onRoofTypeChange('flat')}
                  className={`px-1.5 py-1.5 text-[11px] rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                    params.roofType === 'flat'
                      ? 'bg-[#E8DBC2] text-[#5F3912] border-[#8E5B24]/60 font-semibold'
                      : 'bg-[#F7F3EA] text-[#6B5D4D] border-[#D8CEBC] hover:text-[#231C15]'
                  }`}
                >
                  גג שטוח
                </button>
                <button
                  type="button"
                  onClick={() => onRoofTypeChange('tile')}
                  className={`px-1.5 py-1.5 text-[11px] rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                    params.roofType === 'tile'
                      ? 'bg-[#E8DBC2] text-[#5F3912] border-[#8E5B24]/60 font-semibold'
                      : 'bg-[#F7F3EA] text-[#6B5D4D] border-[#D8CEBC] hover:text-[#231C15]'
                  }`}
                >
                  רעפים
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Section 4: Pinned Live Architectural Proportions Footer */}
      <section className="px-4 py-3 bg-[#F3EDE0] border-t border-[#D8CEBC] shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-ornate text-sm font-bold text-[#231C15]">
            מדדי פרופורציה מחושבים
          </h2>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
              metrics.isProportionallyCanonical ? 'text-[#1E6B45]' : 'text-[#9E472D]'
            }`}
          >
            {metrics.isProportionallyCanonical ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>פרופורציה קאנונית</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>חריגה מהיחס המסורתי</span>
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div className="bg-[#FBF9F4] border border-[#D8CEBC] rounded-sm px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[11px] text-[#6B5D4D]">רוחב חזית</span>
            <strong dir="ltr" className="font-mono-tech text-xs font-semibold text-[#231C15]">
              {metrics.totalW.toFixed(1)} m
            </strong>
          </div>
          <div className="bg-[#FBF9F4] border border-[#D8CEBC] rounded-sm px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[11px] text-[#6B5D4D]">שטח קומה</span>
            <strong dir="ltr" className="font-mono-tech text-xs font-semibold text-[#231C15]">
              {metrics.floorArea} m²
            </strong>
          </div>
          <div className="bg-[#FBF9F4] border border-[#D8CEBC] rounded-sm px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[11px] text-[#6B5D4D]">מפתח קשת</span>
            <strong dir="ltr" className="font-mono-tech text-xs font-semibold text-[#7A4B1A]">
              {metrics.archSpan.toFixed(2)} m
            </strong>
          </div>
          <div className="bg-[#FBF9F4] border border-[#D8CEBC] rounded-sm px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[11px] text-[#6B5D4D]">יחס H:W</span>
            <strong dir="ltr" className="font-mono-tech text-xs font-semibold text-[#7A4B1A]">
              1 : {metrics.hwRatio.toFixed(2)}
            </strong>
          </div>
        </div>
      </section>
    </aside>
  );
};
