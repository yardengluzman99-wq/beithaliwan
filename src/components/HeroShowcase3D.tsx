import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DEFAULT_LIWAN_PARAMS } from '../utils/architectureMath';
import { createLiwanTextures } from '../three/liwanTextures';
import { buildLiwanHouse } from '../three/liwanBuilder';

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

function createSoftContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5);
    grad.addColorStop(0, 'rgba(92, 72, 48, 0.26)');
    grad.addColorStop(0.55, 'rgba(130, 105, 74, 0.11)');
    grad.addColorStop(1, 'rgba(247, 243, 234, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const HeroShowcase3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 520;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.68;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 200);
    camera.position.set(19.8, 11.2, 23.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false; // Preserve smooth page scroll over hero
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(0, 2.35, 0);
    controls.update();

    // Warm Golden-Hour / Cool Sky Studio Three-Point Lighting
    const hemiLight = new THREE.HemisphereLight(0xfff4e2, 0xcab89b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffcf94, 1.38);
    keyLight.position.set(20, 14, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 75;
    const d = 18;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e6f2, 0.34);
    rimLight.position.set(-16, 11, -14);
    scene.add(rimLight);

    // Subtle soft radial contact shadow grounded cleanly on parchment
    const shadowTex = createSoftContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(31, 27);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.set(0, -0.02, 1.1);
    scene.add(shadowPlane);

    // Turntable pivot holding the richly detailed traditional Liwan Estate
    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    const tex = createLiwanTextures(renderer.capabilities.getMaxAnisotropy());
    const built = buildLiwanHouse(
      { ...DEFAULT_LIWAN_PARAMS, stories: 2, roofType: 'flat', renderMode: 'realistic' },
      tex,
      []
    );
    Object.values(built.groups).forEach((grp) => turntableGroup.add(grp));
    turntableGroup.rotation.y = -0.22;

    const lanternLight = new THREE.PointLight(0xffb15c, 1.15, 11, 1.8);
    lanternLight.position.copy(built.lanternPosition);
    turntableGroup.add(lanternLight);

    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    let isDragging = false;
    let lastTime = performance.now();

    const onControlStart = () => {
      isDragging = true;
    };
    const onControlEnd = () => {
      isDragging = false;
      lastTime = performance.now();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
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

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!reducedMotion && !isDragging && isVisible) {
        turntableGroup.rotation.y += delta * 0.24;
      }
      controls.update();
      renderer.render(scene, camera);

      if (!isVisible) return;
      if (reducedMotion && !isDragging) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed) return;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      lastTime = performance.now();
      tick();
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry?.isIntersecting);
        if (nextVisible && !isVisible) {
          isVisible = true;
          startLoop();
        } else if (!nextVisible) {
          isVisible = false;
          window.cancelAnimationFrame(frameId);
          window.clearTimeout(frameId);
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onControlsChange = () => {
      if (reducedMotion || !isVisible) {
        renderer.render(scene, camera);
      }
    };
    controls.addEventListener('change', onControlsChange);

    const onResize = () => {
      if (disposed) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw === 0 || ch === 0) return;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    startLoop();

    return () => {
      disposed = true;
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      built.dispose();
      tex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="w-full select-none">
      <div
        ref={containerRef}
        data-testid="hero-3d-showcase"
        className="w-full h-[370px] sm:h-[470px] lg:h-[550px] cursor-grab active:cursor-grabbing"
        aria-label="דגם תלת-ממדי מרונדר ומסתובב של בית הליוואן המסורתי"
      />
      <div className="pointer-events-none text-center text-xs text-[#857562] mt-2">
        דגם תלת־ממדי מסתובב · ניתן לגרור לסיבוב ידני
      </div>
    </div>
  );
};
