import { useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ThemeContext } from '../context/themeContextValue';

function createRoundedRectShape(THREE, width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createRoundedHexShape(THREE, radius, corner) {
  const shape = new THREE.Shape();
  const points = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 3) * i;
    points.push(new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
  }

  for (let i = 0; i < 6; i += 1) {
    const prev = points[(i + 5) % 6];
    const curr = points[i];
    const next = points[(i + 1) % 6];
    const toPrev = new THREE.Vector2().subVectors(prev, curr).normalize().multiplyScalar(corner);
    const toNext = new THREE.Vector2().subVectors(next, curr).normalize().multiplyScalar(corner);
    const start = new THREE.Vector2().addVectors(curr, toPrev);
    const end = new THREE.Vector2().addVectors(curr, toNext);

    if (i === 0) {
      shape.moveTo(start.x, start.y);
    } else {
      shape.lineTo(start.x, start.y);
    }
    shape.quadraticCurveTo(curr.x, curr.y, end.x, end.y);
  }
  shape.closePath();
  return shape;
}

function createLabelTexture(THREE, text, {
  width = 512,
  height = 256,
  color = '#17252a',
  font = '600 72px Inter, "Segoe UI", sans-serif',
  subtle = false,
  accentColor = '#2349bd',
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, width, height);

  if (subtle) {
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 4;
    const pad = 28;
    const len = 26;
    ctx.beginPath();
    ctx.moveTo(pad, pad + len);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + len, pad);
    ctx.moveTo(width - pad - len, height - pad);
    ctx.lineTo(width - pad, height - pad);
    ctx.lineTo(width - pad, height - pad - len);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createIsometricGrid(THREE, lineColor, isDark) {
  const positions = [];
  const size = 4.6;
  const step = 0.92;
  for (let i = -size; i <= size + 0.001; i += step) {
    positions.push(-size, 0, i, size, 0, i);
    positions.push(i, 0, -size, i, 0, size);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const material = new THREE.LineBasicMaterial({
    color: lineColor,
    transparent: true,
    opacity: isDark ? 0.22 : 0.34,
  });
  const grid = new THREE.LineSegments(geometry, material);
  grid.rotation.y = Math.PI / 4;
  grid.position.y = -0.34;
  return grid;
}

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

export default function HeroDonorFlow({ activeTopic = null }) {
  const { t } = useTranslation();
  const themeContext = useContext(ThemeContext);
  const theme = themeContext?.theme === 'dark' ? 'dark' : 'light';

  const containerRef = useRef(null);
  const canvasHostRef = useRef(null);
  const activeTopicRef = useRef(activeTopic);
  const [webglReady, setWebglReady] = useState(false);

  const membersLabel = t('hero.flow.members', 'Socios');
  const modelo182Label = t('hero.flow.modelo182', 'Modelo 182');
  const ariaLabel = t(
    'hero.flow.ariaLabel',
    'Diagrama interactivo: Bizum, Redsys y SEPA conectados a CiviCRM para gestionar socios y automatizar el Modelo 182.',
  );

  useEffect(() => {
    activeTopicRef.current = activeTopic;
  }, [activeTopic]);

  useEffect(() => {
    const container = containerRef.current;
    const canvasHost = canvasHostRef.current;
    if (!container || !canvasHost || typeof window === 'undefined') return undefined;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    let cancelled = false;
    let frameId = null;
    let renderer = null;
    let resizeObserver = null;
    let intersectionObserver = null;
    let isInView = true;
    let isPageVisible = document.visibilityState !== 'hidden';

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    const disposables = [];

    const readToken = (styles, name, fallback) => styles.getPropertyValue(name).trim() || fallback;

    const handlePointerMove = (event) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      targetPointer.x = 0;
      targetPointer.y = 0;
    };

    const initScene = async () => {
      let THREE;
      try {
        THREE = await import('three');
      } catch {
        return;
      }
      if (cancelled) return;

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 480;

      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;

      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvasHost.innerHTML = '';
      canvasHost.appendChild(canvas);

      const styles = getComputedStyle(container);
      const isDark = theme === 'dark';
      const paperHex = readToken(styles, '--site-paper', isDark ? '#172229' : '#fffefa');
      const inkHex = readToken(styles, '--site-ink', isDark ? '#f1f4f1' : '#17252a');
      const accentHex = readToken(styles, '--site-accent', isDark ? '#a7bfff' : '#2349bd');
      const tintHex = readToken(styles, '--site-tint', isDark ? '#233553' : '#e8eeff');
      const lineHex = readToken(styles, '--site-line', isDark ? '#44575f' : '#c8cfcc');

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(29, width / height, 0.1, 60);
      camera.position.set(0, 7.6, 11.2);
      camera.lookAt(0, -0.05, 0);

      // Soft daylight studio lights
      const hemiLight = new THREE.HemisphereLight(
        isDark ? 0xcad8f5 : 0xffffff,
        isDark ? 0x16222a : 0xe5e3da,
        isDark ? 1.25 : 1.55,
      );
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.15 : 1.35);
      keyLight.position.set(4.5, 11, 6.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 26;
      const d = 6.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.radius = 4;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(accentHex, isDark ? 0.55 : 0.35);
      fillLight.position.set(-6, 4.5, -3);
      scene.add(fillLight);

      const world = new THREE.Group();
      scene.add(world);

      // Shadow-catcher floor
      const floorGeo = new THREE.PlaneGeometry(18, 12);
      const floorMat = new THREE.ShadowMaterial({
        color: isDark ? 0x05090e : 0x182740,
        opacity: isDark ? 0.34 : 0.11,
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.35;
      floor.receiveShadow = true;
      world.add(floor);
      disposables.push(floorGeo, floorMat);

      // Subtle architectural diamond grid under the hub
      const grid = createIsometricGrid(THREE, lineHex, isDark);
      world.add(grid);
      disposables.push(grid.geometry, grid.material);

      const tileGeoCache = new THREE.ExtrudeGeometry(
        createRoundedRectShape(THREE, 2.15, 0.96, 0.14),
        {
          depth: 0.24,
          bevelEnabled: true,
          bevelThickness: 0.04,
          bevelSize: 0.04,
          bevelSegments: 3,
          curveSegments: 10,
        },
      );
      tileGeoCache.rotateX(-Math.PI / 2);
      disposables.push(tileGeoCache);

      const tileEdgesGeo = new THREE.EdgesGeometry(tileGeoCache, 24);
      disposables.push(tileEdgesGeo);

      const labelPlaneGeo = new THREE.PlaneGeometry(1.96, 0.84);
      labelPlaneGeo.rotateX(-Math.PI / 2);
      disposables.push(labelPlaneGeo);

      const basePaperColor = new THREE.Color(paperHex);
      const accentColor = new THREE.Color(accentHex);
      const tintColor = new THREE.Color(tintHex);
      const lineColor = new THREE.Color(lineHex);

      const tiles = [];
      const addTile = ({ label, x, z, group }) => {
        const tileGroup = new THREE.Group();
        tileGroup.position.set(x, -0.1, z);

        const bodyMat = new THREE.MeshStandardMaterial({
          color: basePaperColor.clone(),
          roughness: isDark ? 0.55 : 0.62,
          metalness: isDark ? 0.08 : 0.03,
        });
        const mesh = new THREE.Mesh(tileGeoCache, bodyMat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        tileGroup.add(mesh);

        const edgeMat = new THREE.LineBasicMaterial({
          color: lineColor.clone(),
          transparent: true,
          opacity: isDark ? 0.6 : 0.55,
        });
        const edges = new THREE.LineSegments(tileEdgesGeo, edgeMat);
        tileGroup.add(edges);

        const fontSize = label.length > 8 ? 60 : 74;
        const texture = createLabelTexture(THREE, label, {
          color: inkHex,
          font: `650 ${fontSize}px Inter, "Segoe UI", sans-serif`,
          subtle: true,
          accentColor: accentHex,
        });
        const labelMat = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
        });
        const labelMesh = new THREE.Mesh(labelPlaneGeo, labelMat);
        labelMesh.position.y = 0.29;
        tileGroup.add(labelMesh);

        world.add(tileGroup);
        disposables.push(bodyMat, edgeMat, labelMat);
        if (texture) disposables.push(texture);

        tiles.push({
          group,
          tileGroup,
          bodyMat,
          edgeMat,
          baseY: -0.1,
        });
      };

      addTile({ label: 'Bizum', x: -3.55, z: -1.55, group: 'payments' });
      addTile({ label: 'Redsys', x: -3.55, z: 0, group: 'payments' });
      addTile({ label: 'SEPA', x: -3.55, z: 1.55, group: 'payments' });
      addTile({ label: membersLabel, x: 3.55, z: -0.92, group: 'memberships' });
      addTile({ label: modelo182Label, x: 3.55, z: 0.92, group: 'modelo182' });

      // Central CiviCRM translucent hexagonal hub
      const hubGroup = new THREE.Group();
      hubGroup.position.set(0, -0.05, 0);

      const hexGeo = new THREE.ExtrudeGeometry(
        createRoundedHexShape(THREE, 1.32, 0.2),
        {
          depth: 0.56,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.05,
          bevelSegments: 4,
          curveSegments: 12,
        },
      );
      hexGeo.rotateX(-Math.PI / 2);
      hexGeo.rotateY(Math.PI / 6);

      const hubMat = new THREE.MeshPhysicalMaterial({
        color: tintColor.clone(),
        emissive: accentColor.clone(),
        emissiveIntensity: isDark ? 0.18 : 0.06,
        roughness: 0.28,
        metalness: 0.06,
        transparent: true,
        opacity: isDark ? 0.88 : 0.92,
        clearcoat: 0.65,
        clearcoatRoughness: 0.22,
      });
      const hubMesh = new THREE.Mesh(hexGeo, hubMat);
      hubMesh.castShadow = true;
      hubMesh.receiveShadow = true;
      hubGroup.add(hubMesh);

      const hubEdgesGeo = new THREE.EdgesGeometry(hexGeo, 24);
      const hubEdgesMat = new THREE.LineBasicMaterial({
        color: accentColor.clone(),
        transparent: true,
        opacity: isDark ? 0.8 : 0.55,
      });
      hubGroup.add(new THREE.LineSegments(hubEdgesGeo, hubEdgesMat));

      const hubTexture = createLabelTexture(THREE, 'CiviCRM', {
        width: 512,
        height: 256,
        color: inkHex,
        font: '700 88px Outfit, Inter, sans-serif',
      });
      const hubLabelGeo = new THREE.PlaneGeometry(1.9, 0.95);
      hubLabelGeo.rotateX(-Math.PI / 2);
      const hubLabelMat = new THREE.MeshBasicMaterial({
        map: hubTexture,
        transparent: true,
        depthWrite: false,
      });
      const hubLabelMesh = new THREE.Mesh(hubLabelGeo, hubLabelMat);
      hubLabelMesh.position.y = 0.64;
      hubLabelMesh.rotation.y = 0.35;
      hubGroup.add(hubLabelMesh);

      world.add(hubGroup);
      disposables.push(hexGeo, hubMat, hubEdgesGeo, hubEdgesMat, hubLabelGeo, hubLabelMat);
      if (hubTexture) disposables.push(hubTexture);

      // Curved connector tubes and travelling pulse spheres
      const flowDefs = [
        {
          group: 'payments',
          offset: 0.0,
          points: [
            new THREE.Vector3(-2.45, 0.04, -1.55),
            new THREE.Vector3(-1.68, 0.08, -1.45),
            new THREE.Vector3(-1.55, 0.14, -0.78),
            new THREE.Vector3(-1.05, 0.18, -0.46),
          ],
        },
        {
          group: 'payments',
          offset: 0.34,
          points: [
            new THREE.Vector3(-2.45, 0.04, 0),
            new THREE.Vector3(-1.82, 0.1, 0),
            new THREE.Vector3(-1.22, 0.18, 0),
          ],
        },
        {
          group: 'payments',
          offset: 0.68,
          points: [
            new THREE.Vector3(-2.45, 0.04, 1.55),
            new THREE.Vector3(-1.68, 0.08, 1.45),
            new THREE.Vector3(-1.55, 0.14, 0.78),
            new THREE.Vector3(-1.05, 0.18, 0.46),
          ],
        },
        {
          group: 'memberships',
          offset: 0.18,
          points: [
            new THREE.Vector3(1.05, 0.18, -0.42),
            new THREE.Vector3(1.62, 0.14, -0.78),
            new THREE.Vector3(1.88, 0.08, -0.92),
            new THREE.Vector3(2.45, 0.04, -0.92),
          ],
        },
        {
          group: 'modelo182',
          offset: 0.56,
          points: [
            new THREE.Vector3(1.05, 0.18, 0.42),
            new THREE.Vector3(1.62, 0.14, 0.78),
            new THREE.Vector3(1.88, 0.08, 0.92),
            new THREE.Vector3(2.45, 0.04, 0.92),
          ],
        },
      ];

      const pulseGeo = new THREE.SphereGeometry(0.11, 16, 16);
      const haloGeo = new THREE.SphereGeometry(0.19, 16, 16);
      disposables.push(pulseGeo, haloGeo);

      const flows = flowDefs.map((def) => {
        const curve = new THREE.CatmullRomCurve3(def.points);
        const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.04, 10, false);
        const tubeMat = new THREE.MeshStandardMaterial({
          color: accentColor.clone(),
          emissive: accentColor.clone(),
          emissiveIntensity: isDark ? 0.25 : 0.1,
          roughness: 0.35,
          metalness: 0.1,
          transparent: true,
          opacity: isDark ? 0.85 : 0.78,
        });
        const tube = new THREE.Mesh(tubeGeo, tubeMat);
        tube.castShadow = true;
        world.add(tube);

        const pulseMat = new THREE.MeshStandardMaterial({
          color: isDark ? 0xffffff : accentColor.clone(),
          emissive: accentColor.clone(),
          emissiveIntensity: isDark ? 0.9 : 0.45,
          roughness: 0.2,
          metalness: 0.05,
        });
        const pulse = new THREE.Mesh(pulseGeo, pulseMat);

        const haloMat = new THREE.MeshBasicMaterial({
          color: accentColor.clone(),
          transparent: true,
          opacity: isDark ? 0.28 : 0.2,
          depthWrite: false,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        pulse.add(halo);
        world.add(pulse);

        disposables.push(tubeGeo, tubeMat, pulseMat, haloMat);
        return { curve, group: def.group, offset: def.offset, tubeMat, pulse, pulseMat, haloMat };
      });

      const handleResize = () => {
        if (!renderer || !container) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 480;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };

      const clock = new THREE.Clock();
      let elapsed = 0;

      const renderFrame = () => {
        const dt = Math.min(clock.getDelta(), 0.05);
        elapsed += dt;
        const active = activeTopicRef.current;

        currentPointer.x = lerp(currentPointer.x, targetPointer.x, 0.06);
        currentPointer.y = lerp(currentPointer.y, targetPointer.y, 0.06);

        world.rotation.y = currentPointer.x * 0.14;
        world.rotation.x = currentPointer.y * 0.08;

        hubGroup.position.y = -0.05 + Math.sin(elapsed * 1.4) * 0.055;
        hubMat.emissiveIntensity = lerp(
          hubMat.emissiveIntensity,
          active ? (isDark ? 0.42 : 0.22) : (isDark ? 0.18 : 0.06),
          0.1,
        );
        hubEdgesMat.opacity = lerp(
          hubEdgesMat.opacity,
          active ? 0.95 : (isDark ? 0.78 : 0.55),
          0.1,
        );

        tiles.forEach((tile) => {
          const isMatch = active === tile.group;
          const isDimmed = Boolean(active) && !isMatch;
          const targetY = isMatch ? tile.baseY + 0.12 : tile.baseY;
          tile.tileGroup.position.y = lerp(tile.tileGroup.position.y, targetY, 0.12);
          tile.bodyMat.color.lerp(isMatch ? tintColor : basePaperColor, 0.1);
          tile.edgeMat.color.lerp(isMatch ? accentColor : lineColor, 0.12);
          tile.edgeMat.opacity = lerp(tile.edgeMat.opacity, isMatch ? 0.95 : (isDimmed ? 0.28 : 0.55), 0.12);
        });

        flows.forEach((flow) => {
          const isMatch = active === flow.group;
          const isDimmed = Boolean(active) && !isMatch;
          const speed = isMatch ? 0.42 : (isDimmed ? 0.12 : 0.24);
          const progress = (elapsed * speed + flow.offset) % 1;
          flow.curve.getPointAt(progress, flow.pulse.position);

          const targetScale = isMatch ? 1.28 : (isDimmed ? 0.8 : 1.0);
          flow.pulse.scale.setScalar(lerp(flow.pulse.scale.x, targetScale, 0.12));
          flow.tubeMat.opacity = lerp(flow.tubeMat.opacity, isMatch ? 1 : (isDimmed ? 0.25 : 0.78), 0.1);
          flow.tubeMat.emissiveIntensity = lerp(flow.tubeMat.emissiveIntensity, isMatch ? 0.55 : (isDark ? 0.22 : 0.08), 0.1);
          flow.haloMat.opacity = lerp(flow.haloMat.opacity, isMatch ? 0.42 : (isDimmed ? 0.08 : 0.2), 0.1);
        });

        renderer.render(scene, camera);
      };

      const startLoop = () => {
        if (cancelled || frameId !== null || !isInView || !isPageVisible) return;
        clock.getDelta();
        const tick = () => {
          if (cancelled || !isInView || !isPageVisible) {
            frameId = null;
            return;
          }
          renderFrame();
          frameId = window.requestAnimationFrame(tick);
        };
        frameId = window.requestAnimationFrame(tick);
      };

      const stopLoop = () => {
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
          frameId = null;
        }
      };

      const handleVisibilityChange = () => {
        isPageVisible = document.visibilityState !== 'hidden';
        if (isPageVisible) startLoop();
        else stopLoop();
      };

      container.addEventListener('pointermove', handlePointerMove);
      container.addEventListener('pointerleave', handlePointerLeave);
      document.addEventListener('visibilitychange', handleVisibilityChange);

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
      }

      if (typeof IntersectionObserver !== 'undefined') {
        intersectionObserver = new IntersectionObserver(
          ([entry]) => {
            isInView = entry.isIntersecting;
            if (isInView) startLoop();
            else stopLoop();
          },
          { threshold: 0.05 },
        );
        intersectionObserver.observe(container);
      }

      renderFrame();
      setWebglReady(true);
      startLoop();

      return () => {
        stopLoop();
        container.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerleave', handlePointerLeave);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
      };
    };

    let teardownListeners;
    initScene().then((cleanupFn) => {
      if (cancelled) {
        cleanupFn?.();
      } else {
        teardownListeners = cleanupFn;
      }
    });

    return () => {
      cancelled = true;
      setWebglReady(false);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      teardownListeners?.();
      disposables.forEach((item) => item?.dispose?.());
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };
  }, [theme, membersLabel, modelo182Label]);

  const highlightPayments = activeTopic === 'payments';
  const highlightMembers = activeTopic === 'memberships';
  const highlightModelo = activeTopic === 'modelo182';
  const highlightHub = Boolean(activeTopic);

  return (
    <div
      ref={containerRef}
      className={`hero-flow${webglReady ? ' hero-flow--webgl' : ''}${activeTopic ? ' hero-flow--active' : ''}`}
      role="img"
      aria-label={ariaLabel}
    >
      <svg className="hero-flow__fallback" viewBox="0 0 640 480" aria-hidden="true">
        <g className="hero-flow__grid">
          <path d="M320 96 L488 240 L320 384 L152 240 Z" />
          <path d="M320 138 L439 240 L320 342 L201 240 Z" />
          <path d="M180 240 L460 240 M320 112 L320 368" />
        </g>

        <g className={`hero-flow__path${highlightPayments ? ' is-highlighted' : ''}`}>
          <path d="M174 148 C218 148 214 214 258 220" />
          <path d="M174 240 L252 240" />
          <path d="M174 332 C218 332 214 266 258 260" />
          <circle cx="212" cy="184" r="5" />
          <circle cx="213" cy="240" r="5" />
          <circle cx="212" cy="296" r="5" />
        </g>

        <g className={`hero-flow__path${highlightMembers ? ' is-highlighted' : ''}`}>
          <path d="M382 222 C424 214 422 184 466 184" />
          <circle cx="424" cy="200" r="5" />
        </g>

        <g className={`hero-flow__path${highlightModelo ? ' is-highlighted' : ''}`}>
          <path d="M382 258 C424 266 422 296 466 296" />
          <circle cx="424" cy="280" r="5" />
        </g>

        <g className={`hero-flow__tile${highlightPayments ? ' is-highlighted' : ''}`} data-flow-group="payments">
          <rect x="44" y="122" width="130" height="52" rx="10" />
          <text x="109" y="153" textAnchor="middle">Bizum</text>
          <rect x="44" y="214" width="130" height="52" rx="10" />
          <text x="109" y="245" textAnchor="middle">Redsys</text>
          <rect x="44" y="306" width="130" height="52" rx="10" />
          <text x="109" y="337" textAnchor="middle">SEPA</text>
        </g>

        <g className={`hero-flow__hub${highlightHub ? ' is-highlighted' : ''}`} data-flow-group="hub">
          <polygon points="320,174 384,210 384,270 320,306 256,270 256,210" />
          <text x="320" y="246" textAnchor="middle">CiviCRM</text>
        </g>

        <g className={`hero-flow__tile${highlightMembers ? ' is-highlighted' : ''}`} data-flow-group="memberships">
          <rect x="466" y="158" width="130" height="52" rx="10" />
          <text x="531" y="189" textAnchor="middle">{membersLabel}</text>
        </g>

        <g className={`hero-flow__tile${highlightModelo ? ' is-highlighted' : ''}`} data-flow-group="modelo182">
          <rect x="466" y="270" width="130" height="52" rx="10" />
          <text x="531" y="301" textAnchor="middle">{modelo182Label}</text>
        </g>
      </svg>

      <div ref={canvasHostRef} className="hero-flow__canvas" aria-hidden="true" />
    </div>
  );
}
