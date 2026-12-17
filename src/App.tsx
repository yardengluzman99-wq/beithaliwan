import { useCallback, useState } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { ControlSidebar } from './components/ControlSidebar';
import { LiwanViewport, type DetailToastData } from './components/LiwanViewport';
import { ArchiveModal } from './components/ArchiveModal';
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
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
    setArchiveOpen(false);
    setActiveToast({
      title: `נטענו פרופורציות: ${ex.name}`,
      arab: `${ex.arabName} · ${ex.loc}`,
      desc: `${ex.desc} (רוחב ליוואן ${ex.w}מ׳, עומק ${ex.d}מ׳, גובה ${ex.h}מ׳, קיר ${ex.wall}מ׳).`,
    });
  }, []);

  return (
    <div dir="rtl" className="flex flex-col min-h-screen lg:h-screen lg:overflow-hidden bg-[#F7F3EA] text-[#231C15]">
      <HeaderBar onOpenArchive={() => setArchiveOpen(true)} />

      <div className="flex-1 flex flex-col-reverse lg:flex-row lg:min-h-0">
        <ControlSidebar
          params={params}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          onViewChange={handleViewChange}
          onNumericParamChange={handleNumericParamChange}
          onStoriesChange={handleStoriesChange}
          onRoofTypeChange={handleRoofTypeChange}
          onLayerToggle={handleLayerToggle}
        />

        <div className="relative w-full h-[54vh] min-h-[360px] shrink-0 lg:flex-1 lg:h-full lg:min-h-0">
          <LiwanViewport
            params={params}
            onRenderModeChange={handleRenderModeChange}
            onSunTimeChange={handleSunTimeChange}
            onToggleAnno={handleToggleAnno}
            activeToast={activeToast}
            onSelectToast={setActiveToast}
          />
        </div>
      </div>

      <ArchiveModal
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        onLoadExample={handleLoadExample}
      />
    </div>
  );
}
