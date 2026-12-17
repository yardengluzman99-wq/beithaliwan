import React from 'react';
import { CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import {
  calculateLiwanMetrics,
  DEFAULT_LIWAN_PARAMS,
  type LayerKey,
  type LiwanParams,
} from '../utils/architectureMath';

interface StudioControlsDeckProps {
  params: LiwanParams;
  onNumericParamChange: (key: 'liwanW' | 'depth' | 'height' | 'wallT' | 'explode', value: number) => void;
  onStoriesChange: (stories: 1 | 2) => void;
  onRoofTypeChange: (roofType: 'flat' | 'tile') => void;
  onResetDefaults: () => void;
}

const LAYER_OPTIONS: { key: LayerKey; label: string }[] = [
  { key: 'roof', label: 'גג / רעפים' },
  { key: 'vaults', label: 'קמרונות צולבים' },
  { key: 'arcade', label: 'חזית 3 הקשתות' },
  { key: 'walls', label: 'קירות אבן דבש' },
  { key: 'ground', label: 'מסד ודרג חוץ' },
  { key: 'site', label: 'חצר (חוש) ועצים' },
];

const LiveArchitecturalPlanSVG: React.FC<{ params: LiwanParams }> = ({ params }) => {
  const metrics = calculateLiwanMetrics(params);
  const maxW = 19;
  const maxD = 12.5;
  const scale = Math.min(182 / Math.max(metrics.totalW, maxW * 0.6), 98 / Math.max(metrics.totalD, maxD * 0.55));
  const bw = metrics.totalW * scale;
  const bd = metrics.totalD * scale;
  const wallPx = Math.max(3, params.wallT * scale);
  const sidePx = metrics.sideW * scale;
  const liwanPx = params.liwanW * scale;
  const x0 = (260 - bw) / 2;
  const y0 = 32;
  const xL = x0 + wallPx + sidePx;
  const xR = xL + liwanPx + wallPx;

  return (
    <svg
      viewBox="0 0 260 198"
      className="w-full h-auto bg-[#F7F3EA] border border-[#DFD5C3] rounded-xl"
      role="img"
      aria-label={`שרטוט תוכנית פרמטרי: רוחב ${metrics.totalW.toFixed(1)} מטר, עומק ${metrics.totalD.toFixed(1)} מטר`}
    >
      <defs>
        <pattern id="courtHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#C7B9A2" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Top Dimension Line (Total Width) */}
      <g stroke="#5C4E3E" strokeWidth="0.9">
        <line x1={x0} y1={19} x2={x0 + bw} y2={19} />
        <line x1={x0} y1={15} x2={x0} y2={23} />
        <line x1={x0 + bw} y1={15} x2={x0 + bw} y2={23} />
      </g>
      <text x="130" y="13" textAnchor="middle" direction="ltr" fontSize="10" fontWeight="600" fill="#231C15">
        {metrics.totalW.toFixed(2)} m
      </text>

      {/* Right Dimension Line (Total Depth) */}
      <g stroke="#5C4E3E" strokeWidth="0.9">
        <line x1={x0 + bw + 12} y1={y0} x2={x0 + bw + 12} y2={y0 + bd} />
        <line x1={x0 + bw + 8} y1={y0} x2={x0 + bw + 16} y2={y0} />
        <line x1={x0 + bw + 8} y1={y0 + bd} x2={x0 + bw + 16} y2={y0 + bd} />
      </g>
      <text
        x={x0 + bw + 21}
        y={y0 + bd / 2}
        textAnchor="middle"
        direction="ltr"
        fontSize="9.5"
        fontWeight="600"
        fill="#231C15"
        transform={`rotate(-90 ${x0 + bw + 21} ${y0 + bd / 2})`}
      >
        {metrics.totalD.toFixed(2)} m
      </text>

      {/* Hatched Front Courtyard Apron */}
      <rect
        x={x0}
        y={y0 + bd + 4}
        width={bw}
        height={24}
        fill="url(#courtHatch)"
        stroke="#B4A289"
        strokeWidth="0.9"
        strokeDasharray="3 2"
      />
      <text x="130" y={y0 + bd + 19} textAnchor="middle" fontSize="9.5" fill="#6B5D4D">
        חצר · {params.stories === 2 ? 'מרפסת + דרג חוץ' : 'רחבת כניסה'}
      </text>

      {/* Exterior Wall Poché */}
      <rect x={x0} y={y0} width={bw} height={bd} fill="#2B2118" />

      {/* Left Wing Rooms (2 rooms) */}
      <rect
        x={x0 + wallPx}
        y={y0 + wallPx}
        width={sidePx}
        height={(bd - 2 * wallPx - wallPx * 0.65) / 2}
        fill="#FBF9F4"
      />
      <rect
        x={x0 + wallPx}
        y={y0 + wallPx + (bd - 2 * wallPx - wallPx * 0.65) / 2 + wallPx * 0.65}
        width={sidePx}
        height={(bd - 2 * wallPx - wallPx * 0.65) / 2}
        fill="#FBF9F4"
      />

      {/* Central Liwan Hall */}
      <rect x={xL} y={y0 + wallPx} width={liwanPx} height={bd - 2 * wallPx} fill="#FBF9F4" />

      {/* Right Wing Rooms (2 rooms) */}
      <rect
        x={xR}
        y={y0 + wallPx}
        width={sidePx}
        height={(bd - 2 * wallPx - wallPx * 0.65) / 2}
        fill="#FBF9F4"
      />
      <rect
        x={xR}
        y={y0 + wallPx + (bd - 2 * wallPx - wallPx * 0.65) / 2 + wallPx * 0.65}
        width={sidePx}
        height={(bd - 2 * wallPx - wallPx * 0.65) / 2}
        fill="#FBF9F4"
      />

      {/* Triple-Arch Arcade Opening along Front Liwan Wall */}
      <rect x={xL + 3} y={y0 + bd - wallPx - 0.5} width={liwanPx - 6} height={wallPx + 1} fill="#FBF9F4" />
      <circle cx={xL + liwanPx * 0.34} cy={y0 + bd - wallPx / 2} r="2.2" fill="#8E5B24" />
      <circle cx={xL + liwanPx * 0.66} cy={y0 + bd - wallPx / 2} r="2.2" fill="#8E5B24" />

      {/* Rear Window Opening */}
      <rect x={xL + liwanPx * 0.35} y={y0 - 0.5} width={liwanPx * 0.3} height={wallPx + 1} fill="#EFE9DC" />

      {/* Cross-Section Cut Line A-A */}
      <line
        x1={x0 - 8}
        y1={y0 + bd * 0.54}
        x2={x0 + bw + 8}
        y2={y0 + bd * 0.54}
        stroke="#9E472D"
        strokeWidth="1.1"
        strokeDasharray="6 3 2 3"
      />
      <circle cx={x0 - 12} cy={y0 + bd * 0.54} r="6" fill="#FBF9F4" stroke="#9E472D" strokeWidth="1" />
      <text x={x0 - 12} y={y0 + bd * 0.54 + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill="#9E472D">
        A
      </text>

      {/* Room Labels */}
      <text x={xL + liwanPx / 2} y={y0 + bd * 0.46} textAnchor="middle" fontSize="10" fontWeight="600" fill="#5C4E3E">
        ליוואן
      </text>
      <text
        x={x0 + wallPx + sidePx / 2}
        y={y0 + bd * 0.32}
        textAnchor="middle"
        fontSize="8.5"
        fill="#7A6A57"
      >
        חדר
      </text>
      <text
        x={xR + sidePx / 2}
        y={y0 + bd * 0.32}
        textAnchor="middle"
        fontSize="8.5"
        fill="#7A6A57"
      >
        חדר
      </text>

      {/* Scale Bar & Footer */}
      <g transform="translate(155, 180)">
        <rect x="0" y="0" width="18" height="3.5" fill="#231C15" />
        <rect x="18" y="0" width="18" height="3.5" fill="#FBF9F4" stroke="#231C15" strokeWidth="0.6" />
        <rect x="36" y="0" width="18" height="3.5" fill="#231C15" />
        <text x="0" y="12" fontSize="7.5" fill="#6B5D4D">0</text>
        <text x="54" y="12" textAnchor="end" fontSize="7.5" fill="#6B5D4D">5m</text>
      </g>
      <text x="20" y="189" fontSize="8" fill="#6B5D4D">
        תוכנית קומה · קנה מידה דינמי
      </text>
    </svg>
  );
};

export const StudioControlsDeck: React.FC<StudioControlsDeckProps> = ({
  params,
  onNumericParamChange,
  onStoriesChange,
  onRoofTypeChange,
  onResetDefaults,
}) => {
  const metrics = calculateLiwanMetrics(params);
  const isDefault =
    params.liwanW === DEFAULT_LIWAN_PARAMS.liwanW &&
    params.depth === DEFAULT_LIWAN_PARAMS.depth &&
    params.height === DEFAULT_LIWAN_PARAMS.height &&
    params.wallT === DEFAULT_LIWAN_PARAMS.wallT &&
    params.stories === DEFAULT_LIWAN_PARAMS.stories &&
    params.roofType === DEFAULT_LIWAN_PARAMS.roofType &&
    params.explode === 0;

  return (
    <div id="controls" className="scroll-mt-24">
      {/* Unified Spacious Studio Control Card with Live Dynamic Floorplan */}
      <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-2xl p-6 space-y-5">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#EAE2D3] pb-3.5">
          <div>
            <h3 className="font-ornate text-2xl font-bold text-[#231C15]">גודל ופרופורציות</h3>
            <span className="font-arab text-base text-[#8E5B24]">النسب والأبعاد</span>
          </div>
          <button
            type="button"
            onClick={onResetDefaults}
            disabled={isDefault}
            className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-colors ${
              isDefault
                ? 'text-[#B5A897] cursor-default'
                : 'text-[#8E5B24] hover:text-[#6D4418] cursor-pointer'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>איפוס</span>
          </button>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="sldWidth" className="text-[#4E4133] font-medium">
                רוחב הליוואן (W)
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
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="sldDepth" className="text-[#4E4133] font-medium">
                עומק הבית (D)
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
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="sldHeight" className="text-[#4E4133] font-medium">
                גובה קמרונות (H)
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
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="sldWall" className="text-[#4E4133] font-medium">
                עובי קירות אבן (T)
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

          <div>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="sldExplode" className="text-[#4E4133] font-medium">
                פירוק אקסונומטרי
              </label>
              <span dir="ltr" className="font-mono-tech text-[#7A4B1A] font-semibold">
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
        </div>

        {/* Stories & Roof Switchers */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <div className="text-xs text-[#6B5D4D] mb-1.5 font-medium">קומות</div>
            <div className="inline-flex w-full bg-[#EFE9DC] rounded-xl p-1">
              <button
                type="button"
                onClick={() => onStoriesChange(1)}
                className={`flex-1 py-1.5 text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  params.stories === 1
                    ? 'bg-[#FBF9F4] text-[#231C15] font-semibold shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#231C15]'
                }`}
              >
                1 (מסטבה)
              </button>
              <button
                type="button"
                onClick={() => onStoriesChange(2)}
                className={`flex-1 py-1.5 text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  params.stories === 2
                    ? 'bg-[#FBF9F4] text-[#231C15] font-semibold shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#231C15]'
                }`}
              >
                2 + דרג
              </button>
            </div>
          </div>

          <div>
            <div className="text-xs text-[#6B5D4D] mb-1.5 font-medium">קירוי</div>
            <div className="inline-flex w-full bg-[#EFE9DC] rounded-xl p-1">
              <button
                type="button"
                onClick={() => onRoofTypeChange('flat')}
                className={`flex-1 py-1.5 text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  params.roofType === 'flat'
                    ? 'bg-[#FBF9F4] text-[#231C15] font-semibold shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#231C15]'
                }`}
              >
                גג שטוח
              </button>
              <button
                type="button"
                onClick={() => onRoofTypeChange('tile')}
                className={`flex-1 py-1.5 text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  params.roofType === 'tile'
                    ? 'bg-[#FBF9F4] text-[#231C15] font-semibold shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#231C15]'
                }`}
              >
                רעפים
              </button>
            </div>
          </div>
        </div>

        {/* Hairline Architectural Readout Rows */}
        <div className="divide-y divide-[#EAE2D3] border-t border-b border-[#EAE2D3] text-sm">
          <div className="flex items-center justify-between py-2.5">
            <span className="text-[#6B5D4D]">רוחב חזית כולל</span>
            <span dir="ltr" className="font-mono-tech font-semibold text-[#231C15]">
              {metrics.totalW.toFixed(1)} m
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-[#6B5D4D]">שטח קומה בנוי</span>
            <span dir="ltr" className="font-mono-tech font-semibold text-[#231C15]">
              {metrics.floorArea} m²
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-[#6B5D4D]">מפתח קשת / יחס H:W</span>
            <span dir="ltr" className="font-mono-tech font-semibold text-[#7A4B1A]">
              {metrics.archSpan.toFixed(2)} m · 1:{metrics.hwRatio.toFixed(2)}
            </span>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
            metrics.isProportionallyCanonical ? 'text-[#1E6B45]' : 'text-[#9E472D]'
          }`}
        >
          {metrics.isProportionallyCanonical ? (
            <>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>פרופורציה תואמת למסורת הלבנטינית</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>חריגה מהיחס הקאנוני (0.72–1.35)</span>
            </>
          )}
        </div>

        {/* Live Dynamic Architectural Floorplan SVG */}
        <LiveArchitecturalPlanSVG params={params} />
      </div>
    </div>
  );
};

export const LayerToggleBar: React.FC<{
  layers: LiwanParams['layers'];
  onLayerToggle: (layer: LayerKey) => void;
}> = ({ layers, onLayerToggle }) => (
  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
    <div className="flex flex-wrap items-center gap-2">
      {LAYER_OPTIONS.map((layer) => {
        const checked = layers[layer.key];
        return (
          <button
            key={layer.key}
            type="button"
            aria-pressed={checked}
            onClick={() => onLayerToggle(layer.key)}
            className={`px-4 py-2 text-xs sm:text-sm rounded-full border transition-colors cursor-pointer whitespace-nowrap ${
              checked
                ? 'bg-[#8E5B24]/12 border-[#8E5B24]/45 text-[#5F3912] font-medium'
                : 'bg-transparent border-[#DFD6C5] text-[#8E7E6A] hover:text-[#4E4133]'
            }`}
          >
            {layer.label}
          </button>
        );
      })}
    </div>
    <span className="text-xs text-[#857562]">לחץ על רכיב להסתרה או הצגה</span>
  </div>
);

