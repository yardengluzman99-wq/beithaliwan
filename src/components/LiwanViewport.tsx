import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sun, Sunset, Moon, Tag, Ruler, Box, FileCode2, X } from 'lucide-react';
import {
  calculateLiwanMetrics,
  computeExplodeOffsets,
  type LayerKey,
  type LiwanParams,
  type RenderMode,
  type SunTime,
  type ViewMode,
} from '../utils/architectureMath';
import { createLiwanTextures, type LiwanTextureSet } from '../three/liwanTextures';
import { buildLiwanHouse, type AnnoAnchor, type BuiltLiwanHouse } from '../three/liwanBuilder';

export interface DetailToastData {
  title: string;
  arab?: string;
  desc?: string;
}

interface LiwanViewportProps {
  params: LiwanParams;
  onViewChange: (view: ViewMode) => void;
  onRenderModeChange: (mode: RenderMode) => void;
  onSunTimeChange: (sun: SunTime) => void;
  onToggleAnno: (kind: 'mat' | 'dim') => void;
  activeToast: DetailToastData | null;
  onSelectToast: (toast: DetailToastData | null) => void;
}

const _projVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const LiwanViewport: React.FC<LiwanViewportProps> = ({
  params,
  onViewChange,
  onRenderModeChange,
  onSunTimeChange,
  onToggleAnno,
  activeToast,
  onSelectToast,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const annoLayerRef = useRef<HTMLDivElement | null>(null);
  const paramsRef = useRef<LiwanParams>(params);
  const onSelectToastRef = useRef(onSelectToast);
  paramsRef.current = params;
  onSelectToastRef.current = onSelectToast;

  const sceneRef = useRef<{
    scene: THREE.Scene;
    perspCam: THREE.PerspectiveCamera;
    orthoCam: THREE.OrthographicCamera;
    activeCam: THREE.Camera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    sunLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    fillLight: THREE.DirectionalLight;
    lanternLight: THREE.PointLight;
    earthMesh: THREE.Mesh;
    gridHelper: THREE.GridHelper;
    houseRoot: THREE.Group;
    tex: LiwanTextureSet;
    built: BuiltLiwanHouse | null;
    clipPlanes: THREE.Plane[];
    isSoftwareGl: boolean;
    explodeCurrent: number;
    requestRender: () => void;
  } | null>(null);

  const syncAnnotationPins = useRef<() => void>(() => {});

  useEffect(() => {
    const container = mountRef.current;
    const annoLayer = annoLayerRef.current;
    if (!container || !annoLayer) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xefe6d5, 0.013);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const perspCam = new THREE.PerspectiveCamera(40, w / h, 0.1, 200);
    perspCam.position.set(14.5, 10.5, 18.0);

    const aspect = w / h;
    const fr = 13.0;
    const orthoCam = new THREE.OrthographicCamera(-fr * aspect, fr * aspect, fr, -fr, 0.1, 200);

    const controls = new OrbitControls(perspCam, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 3.2, 0);

    const hemiLight = new THREE.HemisphereLight(0xffe4c4, 0x8a7256, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffc98a, 1.45);
    sunLight.position.set(22, 12, 16);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    const d = 19;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xd4e2f0, 0.25);
    fillLight.position.set(-16, 10, -14);
    scene.add(fillLight);

    const lanternLight = new THREE.PointLight(0xffa94d, 1.4, 12, 1.8);
    scene.add(lanternLight);

    const earthGeo = new THREE.CircleGeometry(80, 48);
    earthGeo.rotateX(-Math.PI / 2);
    const earthMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc9, roughness: 0.96 });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.position.y = -0.05;
    earthMesh.receiveShadow = true;
    scene.add(earthMesh);

    const gridHelper = new THREE.GridHelper(36, 36, 0x5c4e3e, 0xc9beaa);
    gridHelper.position.y = -0.02;
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.2;
    });
    scene.add(gridHelper);

    const houseRoot = new THREE.Group();
    scene.add(houseRoot);

    const tex = createLiwanTextures(renderer.capabilities.getMaxAnisotropy());
    const clipPlanes: THREE.Plane[] = [];

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const projectAnnotations = () => {
      const state = sceneRef.current;
      if (!state || !state.built) return;
      const curParams = paramsRef.current;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw === 0 || ch === 0) return;

      const existingNodes = new Map<string, HTMLButtonElement>();
      Array.from(annoLayer.children).forEach((child) => {
        if (child instanceof HTMLButtonElement && child.dataset.annoId) {
          existingNodes.set(child.dataset.annoId, child);
        }
      });

      const activeIds = new Set<string>();
      const placedBoxes: { x: number; y: number }[] = [];

      state.built.annoAnchors.forEach((anchor: AnnoAnchor) => {
        if (anchor.type === 'mat' && !curParams.showMatAnno) return;
        if (anchor.type === 'dim' && !curParams.showDimAnno) return;
        if (curParams.viewMode === 'plan' && anchor.group === 'roof') return;
        const grp = state.built!.groups[anchor.group];
        if (grp && !grp.visible) return;

        _projVec.copy(anchor.pos);
        if (grp) _projVec.add(grp.position);
        _projVec.project(state.activeCam);
        if (_projVec.z > 1) return;

        const sxRaw = (_projVec.x * 0.5 + 0.5) * cw;
        let sy = (-_projVec.y * 0.5 + 0.5) * ch;
        const minTop = 36;
        const minX = cw < 640 ? 78 : 70;
        if (sxRaw < 24 || sxRaw > cw - 24 || sy < 24 || sy > ch - 24) return;
        const sx = Math.min(cw - minX, Math.max(minX, sxRaw));
        sy = Math.max(minTop, sy);

        let finalCollides = false;
        for (let iter = 0; iter < 6; iter++) {
          const collides = placedBoxes.some(
            (b) => Math.abs(b.x - sx) < 174 && Math.abs(b.y - sy) < 32
          );
          if (!collides) {
            finalCollides = false;
            break;
          }
          finalCollides = true;
          if (sy + 32 <= ch - 32 && cw < 640) {
            sy += 32;
          } else if (sy - 32 >= minTop) {
            sy -= 32;
          } else {
            sy += 32;
          }
        }
        if (finalCollides && cw < 640) return;
        placedBoxes.push({ x: sx, y: sy });

        activeIds.add(anchor.id);
        let btn = existingNodes.get(anchor.id);
        if (!btn) {
          btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.annoId = anchor.id;
          annoLayer.appendChild(btn);
        }
        btn.className =
          anchor.type === 'dim'
            ? 'pointer-events-auto absolute -translate-x-1/2 -translate-y-full border border-[#8E5B24]/55 bg-[#FBF9F4]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#6D4418] font-mono-tech whitespace-nowrap rounded-md shadow-xs transition-colors hover:bg-[#EFE9DC]'
            : 'pointer-events-auto absolute -translate-x-1/2 -translate-y-full border border-[#D8CEBC] bg-[#FBF9F4]/95 px-2.5 py-1 text-[11px] font-medium text-[#231C15] whitespace-nowrap rounded-md shadow-xs transition-colors hover:border-[#8E5B24] hover:text-[#6D4418]';
        btn.style.left = `${sx.toFixed(1)}px`;
        btn.style.top = `${sy.toFixed(1)}px`;
        btn.textContent = anchor.title;
        btn.onclick = () => {
          if (anchor.type === 'mat') {
            onSelectToastRef.current({
              title: anchor.title,
              arab: anchor.arab,
              desc: anchor.desc,
            });
          }
        };
      });

      existingNodes.forEach((node, id) => {
        if (!activeIds.has(id)) {
          node.remove();
        }
      });
    };

    syncAnnotationPins.current = projectAnnotations;

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        const st = sceneRef.current;
        if (st) {
          const targetExplode = paramsRef.current.explode;
          let stillAnimating = false;
          if (Math.abs(st.explodeCurrent - targetExplode) > 0.15) {
            st.explodeCurrent = THREE.MathUtils.damp(st.explodeCurrent, targetExplode, 12, delta);
            stillAnimating = true;
          } else {
            st.explodeCurrent = targetExplode;
          }

          if (st.built) {
            const offsets = computeExplodeOffsets(st.explodeCurrent);
            (Object.keys(offsets) as LayerKey[]).forEach((k) => {
              const [ox, oy, oz] = offsets[k];
              st.built!.groups[k].position.set(ox, oy, oz);
            });
          }

          const didDamp = st.controls.update();
          renderer.render(scene, st.activeCam);
          projectAnnotations();

          const done = () => {
            renderBusy = false;
            if (renderDirty || stillAnimating || (didDamp && !isSoftwareGl)) {
              requestRender();
            }
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        } else {
          renderBusy = false;
        }
      });
    };

    sceneRef.current = {
      scene,
      perspCam,
      orthoCam,
      activeCam: perspCam,
      renderer,
      controls,
      sunLight,
      hemiLight,
      fillLight,
      lanternLight,
      earthMesh,
      gridHelper,
      houseRoot,
      tex,
      built: null,
      clipPlanes,
      isSoftwareGl,
      explodeCurrent: paramsRef.current.explode,
      requestRender,
    };

    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (!sceneRef.current) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw === 0 || ch === 0) return;

      perspCam.aspect = cw / ch;
      perspCam.updateProjectionMatrix();

      const asp = cw / ch;
      const frustum = 13.0;
      orthoCam.left = -frustum * asp;
      orthoCam.right = frustum * asp;
      orthoCam.top = frustum;
      orthoCam.bottom = -frustum;
      orthoCam.updateProjectionMatrix();

      renderer.setSize(cw, ch);
      requestRender();
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, perspCam);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      if (sceneRef.current?.built) {
        sceneRef.current.built.dispose();
      }
      tex.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const st = sceneRef.current;
    if (!st) return;

    if (st.built) {
      st.built.dispose();
      while (st.houseRoot.children.length > 0) {
        st.houseRoot.remove(st.houseRoot.children[0]);
      }
    }

    const built = buildLiwanHouse(params, st.tex, st.clipPlanes);
    st.built = built;
    st.lanternLight.position.copy(built.lanternPosition);

    (Object.keys(built.groups) as LayerKey[]).forEach((k) => {
      built.groups[k].visible = params.layers[k];
      st.houseRoot.add(built.groups[k]);
    });

    const offsets = computeExplodeOffsets(st.explodeCurrent);
    (Object.keys(offsets) as LayerKey[]).forEach((k) => {
      const [ox, oy, oz] = offsets[k];
      built.groups[k].position.set(ox, oy, oz);
    });

    st.requestRender();
  }, [
    params.liwanW,
    params.depth,
    params.height,
    params.wallT,
    params.stories,
    params.roofType,
    params.renderMode,
  ]);

  useEffect(() => {
    const st = sceneRef.current;
    if (!st || !st.built) return;
    (Object.keys(params.layers) as LayerKey[]).forEach((k) => {
      st.built!.groups[k].visible = params.layers[k];
    });
    st.requestRender();
  }, [params.layers]);

  useEffect(() => {
    syncAnnotationPins.current();
  }, [params.showMatAnno, params.showDimAnno]);

  useEffect(() => {
    const st = sceneRef.current;
    if (!st) return;
    st.requestRender();
  }, [params.explode]);

  useEffect(() => {
    const st = sceneRef.current;
    if (!st) return;
    const earthMat = st.earthMesh.material as THREE.MeshStandardMaterial;

    if (params.renderMode === 'blueprint') {
      st.scene.fog = new THREE.FogExp2(0xf5f2ea, 0.011);
      st.scene.environmentIntensity = 0.45;
      st.sunLight.color.setHex(0xfffaf0);
      st.sunLight.intensity = 1.15;
      st.sunLight.position.set(16, 24, 16);
      st.hemiLight.color.setHex(0xffffff);
      st.hemiLight.groundColor.setHex(0xe3dccb);
      st.hemiLight.intensity = 0.9;
      st.fillLight.intensity = 0.25;
      st.lanternLight.intensity = 0;
      earthMat.color.setHex(0xf1ece0);
      st.gridHelper.visible = true;
    } else {
      st.gridHelper.visible = params.viewMode !== '3d';
      if (params.sunTime === 'noon') {
        st.scene.fog = new THREE.FogExp2(0xf2ece0, 0.013);
        st.scene.environmentIntensity = 0.68;
        st.sunLight.color.setHex(0xfff6e8);
        st.sunLight.intensity = 1.25;
        st.sunLight.position.set(14, 28, 18);
        st.hemiLight.color.setHex(0xf4f7fa);
        st.hemiLight.groundColor.setHex(0xdfd5c1);
        st.hemiLight.intensity = 0.78;
        st.fillLight.intensity = 0.28;
        st.lanternLight.intensity = 0.3;
        earthMat.color.setHex(0xe8e0cf);
      } else if (params.sunTime === 'sunset') {
        st.scene.fog = new THREE.FogExp2(0xefe6d5, 0.013);
        st.scene.environmentIntensity = 0.58;
        st.sunLight.color.setHex(0xffc785);
        st.sunLight.intensity = 1.3;
        st.sunLight.position.set(22, 11, 16);
        st.hemiLight.color.setHex(0xffe7c9);
        st.hemiLight.groundColor.setHex(0xc8b59a);
        st.hemiLight.intensity = 0.72;
        st.fillLight.intensity = 0.24;
        st.lanternLight.intensity = 1.7;
        earthMat.color.setHex(0xe2d6c1);
      } else {
        st.scene.fog = new THREE.FogExp2(0x161a24, 0.016);
        st.scene.environmentIntensity = 0.14;
        st.sunLight.color.setHex(0x7c97cc);
        st.sunLight.intensity = 0.32;
        st.sunLight.position.set(-14, 20, 12);
        st.hemiLight.color.setHex(0x2d3752);
        st.hemiLight.groundColor.setHex(0x140e0a);
        st.hemiLight.intensity = 0.28;
        st.fillLight.intensity = 0.06;
        st.lanternLight.intensity = 5.5;
        st.lanternLight.distance = 18;
        earthMat.color.setHex(0x241e18);
      }
    }
    st.requestRender();
  }, [params.renderMode, params.sunTime, params.viewMode]);

  useEffect(() => {
    const st = sceneRef.current;
    if (!st || !mountRef.current) return;

    const cw = mountRef.current.clientWidth || 800;
    const ch = mountRef.current.clientHeight || 600;
    const aspect = cw / ch;
    const m = calculateLiwanMetrics(params);
    const midY = m.baseY + params.height / 2;

    st.clipPlanes.length = 0;
    if (params.viewMode === 'plan') {
      st.clipPlanes.push(new THREE.Plane(new THREE.Vector3(0, -1, 0), m.baseY + 1.45));
    } else if (params.viewMode === 'secA') {
      st.clipPlanes.push(new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.1));
    } else if (params.viewMode === 'secB') {
      st.clipPlanes.push(new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.1));
    }

    if (params.viewMode === '3d') {
      st.activeCam = st.perspCam;
      st.perspCam.position.set(14.5, 10.5, 18.0);
      st.controls.object = st.perspCam;
      st.controls.target.set(0, midY * 0.72, 0);
      st.controls.enableRotate = true;
    } else {
      st.activeCam = st.orthoCam;
      const fr = 12.8;
      st.orthoCam.left = -fr * aspect;
      st.orthoCam.right = fr * aspect;
      st.orthoCam.top = fr;
      st.orthoCam.bottom = -fr;
      st.orthoCam.zoom = 1.05;
      st.orthoCam.updateProjectionMatrix();

      st.controls.object = st.orthoCam;
      if (params.viewMode === 'plan') {
        st.orthoCam.position.set(0, 36, 0.01);
        st.controls.target.set(0, m.baseY, 0);
        st.controls.enableRotate = false;
      } else if (params.viewMode === 'secA' || params.viewMode === 'elev') {
        st.orthoCam.position.set(0, midY, 36);
        st.controls.target.set(0, midY, 0);
        st.controls.enableRotate = false;
      } else if (params.viewMode === 'secB') {
        st.orthoCam.position.set(36, midY, 0);
        st.controls.target.set(0, midY, 0);
        st.controls.enableRotate = false;
      }
    }

    st.controls.update();
    st.requestRender();
  }, [params.viewMode, params.stories, params.height]);

  const bgClass =
    params.renderMode === 'blueprint'
      ? 'drafting-grid-bg'
      : params.sunTime === 'noon'
      ? 'bg-gradient-to-b from-[#F5F1E7] to-[#EDE6D6]'
      : params.sunTime === 'sunset'
      ? 'bg-gradient-to-b from-[#F4EDE0] to-[#EAE0CD]'
      : 'bg-gradient-to-b from-[#1A1F2B] to-[#231D18]';

  const viewModes: { id: ViewMode; label: string }[] = [
    { id: '3d', label: 'תלת-ממד' },
    { id: 'plan', label: 'תוכנית' },
    { id: 'secA', label: 'חתך A-A' },
    { id: 'secB', label: 'חתך B-B' },
    { id: 'elev', label: 'חזית' },
  ];

  return (
    <div className="space-y-3.5">
      {/* Uncluttered Single-Row Desktop Toolbar Above Canvas */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* View Switcher */}
        <div className="inline-flex items-center gap-0.5 bg-[#EFE9DC] rounded-xl p-1 max-w-full overflow-x-auto">
          {viewModes.map((v) => {
            const active = params.viewMode === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onViewChange(v.id)}
                className={`px-2.5 py-1.5 text-[11px] sm:text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FBF9F4] text-[#231C15] font-semibold shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#231C15]'
                }`}
              >
                {v.label}
              </button>
            );
          })}
        </div>

        {/* Render, Sun Lighting & Optional Annotation Toggles */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center gap-0.5 bg-[#EFE9DC] rounded-xl p-1">
            <button
              type="button"
              onClick={() => onRenderModeChange('realistic')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] sm:text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                params.renderMode === 'realistic'
                  ? 'bg-[#FBF9F4] text-[#231C15] font-semibold shadow-xs'
                  : 'text-[#6B5D4D] hover:text-[#231C15]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>רינדור חומרים</span>
            </button>
            <button
              type="button"
              onClick={() => onRenderModeChange('blueprint')}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] sm:text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                params.renderMode === 'blueprint'
                  ? 'bg-[#FBF9F4] text-[#231C15] font-semibold shadow-xs'
                  : 'text-[#6B5D4D] hover:text-[#231C15]'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>שרטוט אדריכלי</span>
            </button>
          </div>

          {params.renderMode === 'realistic' && (
            <div className="inline-flex items-center gap-0.5 bg-[#EFE9DC] rounded-xl p-1">
              <button
                type="button"
                onClick={() => onSunTimeChange('noon')}
                aria-label="תאורת צהריים"
                className={`flex items-center gap-1 px-2 py-1.5 text-[11px] sm:text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  params.sunTime === 'noon'
                    ? 'bg-[#FBF9F4] text-[#6D4418] font-semibold shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#231C15]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>צהריים</span>
              </button>
              <button
                type="button"
                onClick={() => onSunTimeChange('sunset')}
                aria-label="תאורת שקיעה"
                className={`flex items-center gap-1 px-2 py-1.5 text-[11px] sm:text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  params.sunTime === 'sunset'
                    ? 'bg-[#FBF9F4] text-[#6D4418] font-semibold shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#231C15]'
                }`}
              >
                <Sunset className="w-3.5 h-3.5" />
                <span>שקיעה</span>
              </button>
              <button
                type="button"
                onClick={() => onSunTimeChange('night')}
                aria-label="תאורת לילה"
                className={`flex items-center gap-1 px-2 py-1.5 text-[11px] sm:text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  params.sunTime === 'night'
                    ? 'bg-[#FBF9F4] text-[#6D4418] font-semibold shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#231C15]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>לילה</span>
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-0.5 bg-[#EFE9DC] rounded-xl p-1">
            <button
              type="button"
              onClick={() => onToggleAnno('mat')}
              aria-pressed={params.showMatAnno}
              className={`flex items-center gap-1 px-2 py-1.5 text-[11px] sm:text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                params.showMatAnno
                  ? 'bg-[#8E5B24] text-[#FBF9F4] font-semibold shadow-xs'
                  : 'text-[#6B5D4D] hover:text-[#231C15]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>חומרים</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleAnno('dim')}
              aria-pressed={params.showDimAnno}
              className={`flex items-center gap-1 px-2 py-1.5 text-[11px] sm:text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                params.showDimAnno
                  ? 'bg-[#8E5B24] text-[#FBF9F4] font-semibold shadow-xs'
                  : 'text-[#6B5D4D] hover:text-[#231C15]'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>מידות</span>
            </button>
          </div>
        </div>
      </div>

      {/* Serene Uncluttered 3D Viewport */}
      <div
        className={`relative w-full h-[64vh] min-h-[480px] max-h-[680px] rounded-2xl border border-[#E5DDD0] overflow-hidden select-none ${bgClass}`}
      >
        <div
          ref={mountRef}
          data-testid="liwan-canvas-container"
          className="w-full h-full cursor-grab active:cursor-grabbing"
        />

        {/* Optional Projected 3D Annotations Layer (Hidden by default for clean view) */}
        <div ref={annoLayerRef} className="pointer-events-none absolute inset-0 overflow-hidden z-10" />

        {/* Architectural Detail Inspection Card */}
        {activeToast && (
          <div
            role="region"
            aria-label="פרט אדריכלי"
            className="absolute bottom-4 right-4 left-4 sm:right-auto sm:bottom-5 sm:left-5 z-20 sm:max-w-sm bg-[#FBF9F4]/98 border border-[#D8CEBC] rounded-xl p-4 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-ornate text-base font-bold text-[#6D4418] leading-snug">
                  {activeToast.title}
                </h4>
                {activeToast.arab && (
                  <div className="font-arab text-sm text-[#5C4E3E] mt-0.5">{activeToast.arab}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectToast(null)}
                aria-label="סגור פירוט אדריכלי"
                className="p-1 text-[#7A6A57] hover:text-[#231C15] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {activeToast.desc && (
              <p className="mt-2 text-xs leading-relaxed text-[#3E3328]">{activeToast.desc}</p>
            )}
          </div>
        )}

        {/* Quiet Single-Line Orbit Hint */}
        <div
          className={`pointer-events-none absolute bottom-3.5 left-4 z-10 text-[11px] ${
            params.sunTime === 'night' && params.renderMode === 'realistic'
              ? 'text-[#D6CBB8]/75'
              : 'text-[#7A6B59]'
          }`}
        >
          גרור לסיבוב · גלגלת לזום
        </div>
      </div>
    </div>
  );
};
