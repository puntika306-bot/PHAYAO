import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildAllCampusBuildings } from './buildings';
import { buildCampusEnvironment } from './environment';
import { CAMPUS_LOCATIONS, CampusLocation, OVERVIEW_CAMERA } from './locations';
import { createCampusMaterials } from './materials';

export interface CameraRequest {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface CampusViewportProps {
  selectedId: string | null;
  onSelectLocation: (id: string | null) => void;
  cameraRequest: CameraRequest;
  timeHour: number;
  showLabels: boolean;
}

// Reusable math temporaries at module scope (zero GC inside render loop)
const _projVec = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _lookTargetPos = new THREE.Vector3();
const _skyDay = new THREE.Color(0x88d4fa);
const _skySunset = new THREE.Color(0xf4976c);
const _skyNight = new THREE.Color(0x0b152c);
const _fogDay = new THREE.Color(0xbce6ff);
const _fogSunset = new THREE.Color(0xfbc490);
const _fogNight = new THREE.Color(0x111d3a);
const _sunDay = new THREE.Color(0xfff4d6);
const _sunSunset = new THREE.Color(0xff8c42);
const _moonColor = new THREE.Color(0x9ec5ff);
const _hemiSkyDay = new THREE.Color(0xa5f3fc);
const _hemiSkyNight = new THREE.Color(0x2e4374);
const _hemiGroundDay = new THREE.Color(0x65a30d);
const _hemiGroundNight = new THREE.Color(0x0f172a);
const _workingColor = new THREE.Color();

export const CampusViewport: React.FC<CampusViewportProps> = ({
  selectedId,
  onSelectLocation,
  cameraRequest,
  timeHour,
  showLabels,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [webglError, setWebglError] = useState(false);

  // Latest props synced to refs so WebGL loop never restarts on UI changes
  const selectedIdRef = useRef<string | null>(selectedId);
  selectedIdRef.current = selectedId;

  const targetHourRef = useRef<number>(timeHour);
  targetHourRef.current = timeHour;

  const showLabelsRef = useRef<boolean>(showLabels);
  showLabelsRef.current = showLabels;

  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;

  const flyStateRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
    lastNonce: number;
  }>({
    active: false,
    pos: new THREE.Vector3(...OVERVIEW_CAMERA.position),
    target: new THREE.Vector3(...OVERVIEW_CAMERA.target),
    lastNonce: -1,
  });

  useEffect(() => {
    if (cameraRequest.nonce !== flyStateRef.current.lastNonce) {
      flyStateRef.current.lastNonce = cameraRequest.nonce;
      flyStateRef.current.pos.set(...cameraRequest.position);
      flyStateRef.current.target.set(...cameraRequest.target);
      flyStateRef.current.active = true;
    }
  }, [cameraRequest]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    // 1. Detect software WebGL (SwiftShader / llvmpipe / WARP)
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    mount.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    // 2. Scene, Fog & Studio RoomEnvironment
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(_skyDay);
    scene.fog = new THREE.FogExp2(_fogDay.getHex(), 0.0042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnvTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = roomEnvTexture;
    scene.environmentIntensity = 0.55;
    pmremGenerator.dispose();

    // 3. Camera & OrbitControls (smooth 360 rotation, pan & zoom)
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 450);
    camera.position.set(...OVERVIEW_CAMERA.position);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...OVERVIEW_CAMERA.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.minDistance = 14;
    controls.maxDistance = 165;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.panSpeed = 0.9;
    controls.rotateSpeed = 0.8;
    controls.zoomSpeed = 1.05;
    controls.update();

    const stopFlyOnUserDrag = () => {
      flyStateRef.current.active = false;
    };
    controls.addEventListener('start', stopFlyOnUserDrag);

    // 4. Lighting Rig (Key Sun/Moon + Hemisphere Fill + Rim)
    const hemiLight = new THREE.HemisphereLight(_hemiSkyDay, _hemiGroundDay, 0.72);
    hemiLight.position.set(0, 60, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(_sunDay, 1.65);
    sunLight.position.set(52, 72, 48);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 220;
    sunLight.shadow.camera.left = -78;
    sunLight.shadow.camera.right = 78;
    sunLight.shadow.camera.top = 72;
    sunLight.shadow.camera.bottom = -72;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
    rimLight.position.set(-50, 35, -60);
    scene.add(rimLight);

    // 5. Build Low-Poly Campus & Environment
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const materials = createCampusMaterials(isSoftwareGl);
    const buildingsAnim = buildAllCampusBuildings(scene, materials, maxAnisotropy);
    const envAnim = buildCampusEnvironment(scene, materials, maxAnisotropy, isSoftwareGl);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 6. Raycasting for direct 3D building clicks (ignore drag gestures)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // User was dragging camera, not clicking
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(buildingsAnim.interactables, true);
      if (hits.length > 0) {
        const locId = hits[0].object.userData.locationId as string | undefined;
        if (locId) {
          onSelectRef.current(locId);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    // 7. Resize Handling
    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 8. Animation Loop (with software-WebGL pacing via afterDraw)
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let currentHour = targetHourRef.current;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const updateDayNight = (hour: number) => {
      // Sun angle across day (6:00 -> 18:30)
      const daySpan = THREE.MathUtils.clamp((hour - 6) / 12.5, 0, 1);
      const sunAngle = daySpan * Math.PI;
      const sunX = -Math.cos(sunAngle) * 85;
      const sunY = Math.sin(sunAngle) * 82;
      const sunZ = 42;

      envAnim.sunMesh.position.set(sunX * 1.6, Math.max(-25, sunY * 1.5), -65);
      envAnim.sunMesh.visible = sunY > -6;

      // Moon opposite sun
      const nightArc = THREE.MathUtils.clamp((hour - 18) / 6, 0, 1);
      envAnim.moonMesh.position.set(
        -55 + nightArc * 110,
        Math.sin(Math.max(0.15, nightArc) * Math.PI) * 78 + 10,
        -95
      );

      // Compute blend weights: sunset peaks around 17.75, night ramps 17.5 -> 19.5
      const sunsetPeak = Math.exp(-Math.pow((hour - 17.7) / 1.15, 2));
      const morningPeak = Math.exp(-Math.pow((hour - 6.3) / 0.9, 2));
      const warmBlend = Math.min(1, sunsetPeak + morningPeak * 0.7);
      const nightFactor =
        hour >= 17.2
          ? THREE.MathUtils.smoothstep(hour, 17.2, 19.4)
          : 1 - THREE.MathUtils.smoothstep(hour, 5.8, 7.6);

      envAnim.moonMesh.visible = nightFactor > 0.15;
      (envAnim.stars.material as THREE.PointsMaterial).opacity = Math.max(
        0,
        (nightFactor - 0.35) * 1.5
      );

      // Sky & Fog colors
      _workingColor.copy(_skyDay).lerp(_skySunset, warmBlend).lerp(_skyNight, nightFactor);
      (scene.background as THREE.Color).copy(_workingColor);

      _workingColor.copy(_fogDay).lerp(_fogSunset, warmBlend).lerp(_fogNight, nightFactor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_workingColor);
        scene.fog.density = THREE.MathUtils.lerp(0.0038, 0.0046, nightFactor);
      }

      // Main directional light switches smoothly from sun to cool moonlight
      if (nightFactor < 0.75) {
        sunLight.position.set(sunX, Math.max(14, sunY), sunZ);
        sunLight.color.copy(_sunDay).lerp(_sunSunset, warmBlend);
        sunLight.intensity = THREE.MathUtils.lerp(1.65, 0.55, nightFactor);
      } else {
        sunLight.position.set(-40, 64, -35);
        sunLight.color.copy(_moonColor);
        sunLight.intensity = THREE.MathUtils.lerp(0.55, 0.48, (nightFactor - 0.75) * 4);
      }

      hemiLight.color.copy(_hemiSkyDay).lerp(_hemiSkyNight, nightFactor);
      hemiLight.groundColor.copy(_hemiGroundDay).lerp(_hemiGroundNight, nightFactor);
      hemiLight.intensity = THREE.MathUtils.lerp(0.75, 0.32, nightFactor);
      rimLight.intensity = THREE.MathUtils.lerp(0.45, 0.25, nightFactor);
      scene.environmentIntensity = THREE.MathUtils.lerp(0.58, 0.28, nightFactor);

      // Building windows, signs & streetlamps glow brightly at night!
      const glowFactor = THREE.MathUtils.smoothstep(nightFactor, 0.2, 0.85);
      const winEmissive = THREE.MathUtils.lerp(0.04, 1.25, glowFactor);
      materials.windowMaterials.forEach((m) => {
        m.emissiveIntensity = winEmissive;
      });
      const bulbEmissive = THREE.MathUtils.lerp(0.1, 2.2, glowFactor);
      materials.lampBulbMaterials.forEach((m) => {
        m.emissiveIntensity = bulbEmissive;
      });

      envAnim.lampGlowSprites.forEach((sp) => {
        (sp.material as THREE.SpriteMaterial).opacity = glowFactor * 0.85;
      });
      envAnim.lampLights.forEach((l) => {
        l.light.intensity = l.maxIntensity * glowFactor;
      });
      buildingsAnim.nightLights.forEach((l) => {
        l.light.intensity = l.maxIntensity * glowFactor;
      });
    };

    const updateFloatingLabels = (w: number, h: number) => {
      const visible = showLabelsRef.current;
      const activeId = selectedIdRef.current;

      for (let i = 0; i < CAMPUS_LOCATIONS.length; i++) {
        const loc = CAMPUS_LOCATIONS[i];
        const el = labelRefs.current[loc.id];
        if (!el) continue;

        if (!visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        _projVec.set(loc.anchor[0], loc.anchor[1] + loc.labelOffsetY, loc.anchor[2]);
        _projVec.project(camera);

        // Hide labels behind camera or outside viewport bounds
        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;

        if (sx < -60 || sx > w + 60 || sy < -30 || sy > h + 30) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const isSelected = activeId === loc.id;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%) scale(${isSelected ? 1.08 : 1})`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.zIndex = isSelected ? '25' : '15';
      }
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      // 1. Smooth time-of-day transition
      currentHour = THREE.MathUtils.damp(currentHour, targetHourRef.current, 5.0, delta);
      updateDayNight(currentHour);

      // 2. Smooth camera fly-to transition
      if (flyStateRef.current.active) {
        _camTargetPos.copy(flyStateRef.current.pos);
        _lookTargetPos.copy(flyStateRef.current.target);
        const lambda = isSoftwareGl ? 12 : 5.2;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, lambda, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookTargetPos.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookTargetPos.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookTargetPos.z, lambda, delta);

        if (
          camera.position.distanceTo(_camTargetPos) < 0.25 &&
          controls.target.distanceTo(_lookTargetPos) < 0.2
        ) {
          flyStateRef.current.active = false;
        }
      }

      controls.update();

      // 3. Animate Thai National Flag waving smoothly
      const posAttr = buildingsAnim.flagGeometry.attributes.position as THREE.BufferAttribute;
      if (posAttr && buildingsAnim.flagBasePositions.length > 0) {
        const base = buildingsAnim.flagBasePositions;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = base[i * 3];
          const by = base[i * 3 + 1];
          const distFromMast = Math.max(0, bx - 0.12);
          const wave = Math.sin(elapsed * 4.2 - distFromMast * 2.1 + by * 0.6) * (0.14 * distFromMast);
          posAttr.setZ(i, wave);
        }
        posAttr.needsUpdate = true;
      }

      // 4. Animate low-poly cars on highway
      for (let i = 0; i < envAnim.cars.length; i++) {
        const c = envAnim.cars[i];
        c.group.position.x += c.speed * c.dir * delta;
        if (c.dir === 1 && c.group.position.x > c.maxX) c.group.position.x = c.minX;
        if (c.dir === -1 && c.group.position.x < c.minX) c.group.position.x = c.maxX;
      }

      // 5. Animate drifting clouds
      for (let i = 0; i < envAnim.clouds.length; i++) {
        const cl = envAnim.clouds[i];
        cl.group.position.x += cl.speed * delta;
        cl.group.position.y = cl.baseY + Math.sin(elapsed * 0.4 + i) * 0.5;
        if (cl.group.position.x > 130) cl.group.position.x = -130;
      }

      // 6. Animate grazing cows gently nodding
      for (let i = 0; i < buildingsAnim.cows.length; i++) {
        const cow = buildingsAnim.cows[i];
        cow.group.rotation.y = cow.baseRotY + Math.sin(elapsed * 0.7 + cow.phase) * 0.14;
      }

      renderer.render(scene, camera);

      const cw = mount.clientWidth || window.innerWidth;
      const ch = mount.clientHeight || window.innerHeight;
      updateFloatingLabels(cw, ch);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.removeEventListener('start', stopFlyOnUserDrag);
      controls.dispose();

      roomEnvTexture.dispose();
      materials.dispose();
      buildingsAnim.disposables.forEach((d) => d.dispose());
      envAnim.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Dedicated WebGL Mount Container */}
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* 3D Floating Thai Building Labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CAMPUS_LOCATIONS.map((loc: CampusLocation) => {
          const isSelected = selectedId === loc.id;
          return (
            <button
              key={loc.id}
              ref={(el) => {
                labelRefs.current[loc.id] = el;
              }}
              type="button"
              onClick={() => onSelectLocation(loc.id)}
              style={{ opacity: 0, left: 0, top: 0 }}
              className={`pointer-events-auto absolute flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold shadow-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                isSelected
                  ? 'border-sky-500 bg-sky-600 text-white shadow-lg'
                  : 'border-slate-200/90 bg-white/95 text-slate-800 hover:border-sky-400 hover:bg-sky-50'
              }`}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: isSelected ? '#fde047' : loc.accentColor }}
              />
              <span>{loc.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* WebGL Context Lost Fallback */}
      {webglError && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-sky-50 p-6">
          <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-lg">
            <h2 className="font-display text-lg font-bold text-slate-900">
              ไม่สามารถเปิดใช้งานการแสดงผล 3 มิติได้
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              เบราว์เซอร์หรืออุปกรณ์ของคุณอาจปิดการทำงานของ WebGL กรุณารีเฟรชหน้าเว็บหรือเปิดใช้ Hardware Acceleration
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
