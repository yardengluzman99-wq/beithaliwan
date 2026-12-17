import { useCallback, useState } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { HeroSection } from './components/HeroSection';
import { EditorialStorySection } from './components/EditorialStorySection';
import { LiwanViewport, type DetailToastData } from './components/LiwanViewport';
import { StudioControlsDeck, LayerToggleBar } from './components/StudioControlsDeck';
import { ArchiveSection } from './components/ArchiveSection';
import {
  DEFAULT_LIWAN_PARAMS,
  type LayerKey,
  type LiwanParams,
  type RenderMode,
  type SunTime,
  type ViewMode,
} from './utils/architectureMath';
import type { LiwanExample } from './data/liwanArchive';

export default function App() {
  const [params, setParams] = useState<LiwanParams>(DEFAULT_LIWAN_PARAMS);
  const [activeExampleId, setActiveExampleId] = useState<number | null>(null);
  const [activeToast, setActiveToast] = useState<DetailToastData | null>(null);

  const handleViewChange = useCallback((viewMode: ViewMode) => {
    setParams((prev) => ({ ...prev, viewMode }));
  }, []);

  const handleNumericParamChange = useCallback(
    (key: 'liwanW' | 'depth' | 'height' | 'wallT' | 'explode', value: number) => {
      setParams((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleStoriesChange = useCallback((stories: 1 | 2) => {
    setParams((prev) => ({ ...prev, stories }));
  }, []);

  const handleRoofTypeChange = useCallback((roofType: 'flat' | 'tile') => {
    setParams((prev) => ({ ...prev, roofType }));
  }, []);

  const handleLayerToggle = useCallback((layer: LayerKey) => {
    setParams((prev) => ({
      ...prev,
      layers: {
        ...prev.layers,
        [layer]: !prev.layers[layer],
      },
    }));
  }, []);

  const handleRenderModeChange = useCallback((renderMode: RenderMode) => {
    setParams((prev) => ({ ...prev, renderMode }));
  }, []);

  const handleSunTimeChange = useCallback((sunTime: SunTime) => {
    setParams((prev) => ({ ...prev, sunTime }));
  }, []);

  const handleToggleAnno = useCallback((kind: 'mat' | 'dim') => {
    setParams((prev) =>
      kind === 'mat'
        ? { ...prev, showMatAnno: !prev.showMatAnno }
        : { ...prev, showDimAnno: !prev.showDimAnno }
    );
  }, []);

  const handleResetDefaults = useCallback(() => {
    setParams((prev) => ({
      ...DEFAULT_LIWAN_PARAMS,
      viewMode: prev.viewMode,
      renderMode: prev.renderMode,
      sunTime: prev.sunTime,
    }));
    setActiveExampleId(null);
  }, []);

  const handleLoadExample = useCallback((ex: LiwanExample) => {
    setParams((prev) => ({
      ...prev,
      liwanW: ex.w,
      depth: ex.d,
      height: ex.h,
      wallT: ex.wall,
      stories: ex.stories,
      roofType: ex.roof,
    }));
    setActiveExampleId(ex.id);
    setActiveToast({
      title: `נטענו פרופורציות: ${ex.name}`,
      arab: `${ex.arabName} · ${ex.loc}`,
      desc: `${ex.desc} (רוחב ליוואן ${ex.w}מ׳, עומק ${ex.d}מ׳, גובה ${ex.h}מ׳, קיר ${ex.wall}מ׳).`,
    });
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div id="top" dir="rtl" className="min-h-screen bg-[#F7F3EA] text-[#231C15] flex flex-col">
      <HeaderBar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-5 sm:px-8 lg:px-10 pb-20">
        {/* Full-Viewport Monumental Hero */}
        <HeroSection />

        {/* Big Scrolling Narrative Chapter (4 Core Principles + Pull Quote) */}
        <EditorialStorySection />

        {/* Spacious Parametric 3D Studio + Side Control & Live Blueprint Panel */}
        <section id="studio" className="scroll-mt-24 py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <div className="text-sm font-medium text-[#8E5B24] mb-2">
                מעבדה תלת־ממדית וחתכים פרמטריים
              </div>
              <h2 className="font-ornate text-4xl sm:text-5xl lg:text-6xl font-bold text-[#231C15] leading-[1.08]">
                הבית מפורק
              </h2>
              <p className="mt-3 text-base sm:text-lg text-[#5C4E3E] max-w-2xl leading-relaxed">
                שנה את ממדי הליוואן, השווה בין קומה אחת לשתי קומות עם דרג חוץ, והסתר או פרק שכבות —
                תוכנית הקומה והמודל התלת־ממדי מתעדכנים במקביל.
              </p>
            </div>
            <div className="font-arab text-2xl sm:text-3xl text-[#8E5B24]">البناء والتفكيك</div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Right Companion Panel: Parametric Sliders + Live Blueprint Plan */}
            <div className="lg:col-span-4 order-2 lg:order-1">
              <StudioControlsDeck
                params={params}
                onNumericParamChange={handleNumericParamChange}
                onStoriesChange={handleStoriesChange}
                onRoofTypeChange={handleRoofTypeChange}
                onResetDefaults={handleResetDefaults}
              />
            </div>

            {/* Left Main Stage: Monumental 3D Interactive Viewport + Clean Layer Toggles */}
            <div className="lg:col-span-8 order-1 lg:order-2 space-y-4">
              <LiwanViewport
                params={params}
                onViewChange={handleViewChange}
                onRenderModeChange={handleRenderModeChange}
                onSunTimeChange={handleSunTimeChange}
                onToggleAnno={handleToggleAnno}
                activeToast={activeToast}
                onSelectToast={setActiveToast}
              />
              <LayerToggleBar layers={params.layers} onLayerToggle={handleLayerToggle} />
            </div>
          </div>
        </section>

        {/* Integrated 20 Examples + Canonical Research Sources */}
        <ArchiveSection activeExampleId={activeExampleId} onLoadExample={handleLoadExample} />
      </main>

      <footer className="mt-12 border-t border-[#E4DAC8] py-10 px-5 sm:px-8 lg:px-10">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4 text-sm text-[#6B5D4D]">
          <div className="flex items-center gap-3">
            <span className="font-ornate font-bold text-[#231C15] text-base">בית הליוואן המסורתי</span>
            <span aria-hidden="true">·</span>
            <span className="font-arab text-lg text-[#8E5B24]">بيت الليوان</span>
          </div>
          <div dir="ltr" className="font-signature text-sm sm:text-base font-semibold text-[#6D4418] tracking-[0.08em]">
            BY YARDEN GLUZMAN
          </div>
        </div>
      </footer>
    </div>
  );
}
