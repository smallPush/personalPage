import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';
import { ThemeContext } from '../context/themeContextValue';
import { contactHref } from '../config/contact';
import { normalizeLang } from '../utils/localePath';
import {
  FLOW_NODES,
  FLOW_SCENARIOS,
  SCENARIO_BUTTON_IDS,
  getHighlightedGroups,
} from '../data/heroFlowScenarios';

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

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

const SVG_NODES = {
  bizum: { x: 44, y: 122, w: 130, h: 52, textX: 109, textY: 153 },
  redsys: { x: 44, y: 214, w: 130, h: 52, textX: 109, textY: 245 },
  sepa: { x: 44, y: 306, w: 130, h: 52, textX: 109, textY: 337 },
  members: { x: 466, y: 158, w: 130, h: 52, textX: 531, textY: 189 },
  modelo182: { x: 466, y: 270, w: 130, h: 52, textX: 531, textY: 301 },
};

export default function HeroDonorFlow({ activeTopic = null }) {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);
  const themeContext = useContext(ThemeContext);
  const theme = themeContext?.theme === 'dark' ? 'dark' : 'light';

  const containerRef = useRef(null);
  const canvasHostRef = useRef(null);
  const activeTopicRef = useRef(activeTopic);
  const modeRef = useRef('connected');
  const activeEventRef = useRef(null);
  const triggerScenarioRef = useRef(() => {});
  const spawnSimulationRef = useRef(null);
  const stepTimersRef = useRef([]);
  const recurringTurnRef = useRef(0);

  const [webglReady, setWebglReady] = useState(false);
  const [mode, setMode] = useState('connected');
  const [activeEvent, setActiveEvent] = useState(null);
  const [activeStep, setActiveStep] = useState(2);
  const [recurringActive, setRecurringActive] = useState(false);

  const membersLabel = t('hero.flow.members', 'Socios');
  const modelo182Label = t('hero.flow.modelo182', 'Modelo 182');
  const ariaLabel = t(
    'hero.flow.ariaLabel',
    'Diagrama interactivo: Bizum, Redsys y SEPA conectados a CiviCRM para gestionar socios y automatizar el Modelo 182.',
  );

  const getNodeLabel = useCallback((node) => (
    node.labelKey ? t(node.labelKey) : node.label
  ), [t]);

  const clearStepTimers = useCallback(() => {
    stepTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    stepTimersRef.current = [];
  }, []);

  const scheduleStepTrace = useCallback(() => {
    clearStepTimers();
    if (prefersReducedMotion()) {
      setActiveStep(2);
      return;
    }
    setActiveStep(0);
    const t1 = window.setTimeout(() => setActiveStep(1), 520);
    const t2 = window.setTimeout(() => setActiveStep(2), 1120);
    stepTimersRef.current = [t1, t2];
  }, [clearStepTimers]);

  const runScenario = useCallback((eventId, { overrideMode = null, keepRecurring = false } = {}) => {
    const scenario = FLOW_SCENARIOS[eventId];
    if (!scenario) return;

    const currentMode = overrideMode || modeRef.current;
    if (!keepRecurring) {
      setRecurringActive(Boolean(scenario.repeating));
    }

    setActiveEvent((prev) => ({
      id: scenario.id,
      nonce: (prev?.nonce || 0) + 1,
    }));
    scheduleStepTrace();
    spawnSimulationRef.current?.(scenario, currentMode);
  }, [scheduleStepTrace]);

  const handleToggleRecurring = useCallback(() => {
    setRecurringActive((prev) => {
      const next = !prev;
      if (next) {
        const scenario = FLOW_SCENARIOS.recurring;
        setActiveEvent((current) => ({
          id: scenario.id,
          nonce: (current?.nonce || 0) + 1,
        }));
        scheduleStepTrace();
        spawnSimulationRef.current?.(scenario, modeRef.current);
      }
      return next;
    });
  }, [scheduleStepTrace]);

  const handleModeChange = useCallback((nextMode) => {
    if (nextMode !== 'connected' && nextMode !== 'disconnected') return;
    modeRef.current = nextMode;
    setMode(nextMode);
    if (activeEventRef.current) {
      const scenario = FLOW_SCENARIOS[activeEventRef.current.id];
      if (scenario) {
        scheduleStepTrace();
        spawnSimulationRef.current?.(scenario, nextMode);
      }
    }
  }, [scheduleStepTrace]);

  const handleNodeKeyDown = useCallback((event, nodeId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      runScenario(nodeId);
    }
  }, [runScenario]);

  useEffect(() => {
    activeTopicRef.current = activeTopic;
  }, [activeTopic]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    activeEventRef.current = activeEvent;
  }, [activeEvent]);

  useEffect(() => {
    triggerScenarioRef.current = (nodeId) => runScenario(nodeId);
  }, [runScenario]);

  useEffect(() => () => {
    clearStepTimers();
  }, [clearStepTimers]);

  useEffect(() => {
    if (!recurringActive) return undefined;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const source = recurringTurnRef.current % 2 === 0 ? 'redsys' : 'sepa';
      recurringTurnRef.current += 1;
      const pulseScenario = {
        ...FLOW_SCENARIOS.recurring,
        sources: [source],
      };
      spawnSimulationRef.current?.(pulseScenario, modeRef.current);
    }, 1800);

    return () => window.clearInterval(intervalId);
  }, [recurringActive]);

  useEffect(() => {
    const container = containerRef.current;
    const canvasHost = canvasHostRef.current;
    if (!container || !canvasHost || typeof window === 'undefined') return undefined;

    if (prefersReducedMotion()) {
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
    const targetOrbit = { x: 0, y: 0 };
    const currentOrbit = { x: 0, y: 0 };
    const dragState = {
      active: false,
      moved: false,
      startX: 0,
      startY: 0,
      startOrbitX: 0,
      startOrbitY: 0,
    };

    const disposables = [];
    const livePackets = [];
    const liveRipples = [];
    let hubFlash = 0;

    const readToken = (styles, name, fallback) => styles.getPropertyValue(name).trim() || fallback;

    const initScene = async () => {
      let THREE;
      try {
        THREE = await import('three');
      } catch {
        return;
      }
      if (cancelled) return;

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 440;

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
      canvas.style.cursor = 'grab';
      canvasHost.innerHTML = '';
      canvasHost.appendChild(canvas);

      const styles = getComputedStyle(container);
      const isDark = theme === 'dark';
      const paperHex = readToken(styles, '--site-paper', isDark ? '#172229' : '#fffefa');
      const inkHex = readToken(styles, '--site-ink', isDark ? '#f1f4f1' : '#17252a');
      const accentHex = readToken(styles, '--site-accent', isDark ? '#a7bfff' : '#2349bd');
      const tintHex = readToken(styles, '--site-tint', isDark ? '#233553' : '#e8eeff');
      const lineHex = readToken(styles, '--site-line', isDark ? '#44575f' : '#c8cfcc');
      const warningHex = readToken(styles, '--site-warning-line', isDark ? '#d99b38' : '#c27816');
      const errorHex = readToken(styles, '--site-error-line', isDark ? '#c77d76' : '#a95e5a');
      const successHex = readToken(styles, '--site-success-line', isDark ? '#6aa787' : '#50836b');

      const basePaperColor = new THREE.Color(paperHex);
      const accentColor = new THREE.Color(accentHex);
      const tintColor = new THREE.Color(tintHex);
      const lineColor = new THREE.Color(lineHex);
      const warningColor = new THREE.Color(warningHex);
      const errorColor = new THREE.Color(errorHex);
      const successColor = new THREE.Color(successHex);
      const mutedTubeColor = new THREE.Color(lineHex);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(29, width / height, 0.1, 60);
      camera.position.set(0, 7.6, 11.4);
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

      const pickables = [];
      const tiles = [];
      const tileMap = new Map();

      const addTile = ({ id, label, x, disconnectedX, z, group }) => {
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
        mesh.userData.nodeId = id;
        tileGroup.add(mesh);
        pickables.push(mesh);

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
        labelMesh.userData.nodeId = id;
        tileGroup.add(labelMesh);
        pickables.push(labelMesh);

        world.add(tileGroup);
        disposables.push(bodyMat, edgeMat, labelMat);
        if (texture) disposables.push(texture);

        const tileRecord = {
          id,
          group,
          tileGroup,
          bodyMat,
          edgeMat,
          connectedX: x,
          disconnectedX,
          z,
          baseY: -0.1,
          pulse: 0,
        };
        tiles.push(tileRecord);
        tileMap.set(id, tileRecord);
      };

      addTile({ id: 'bizum', label: 'Bizum', x: -3.55, disconnectedX: -3.86, z: -1.55, group: 'payments' });
      addTile({ id: 'redsys', label: 'Redsys', x: -3.55, disconnectedX: -3.86, z: 0, group: 'payments' });
      addTile({ id: 'sepa', label: 'SEPA', x: -3.55, disconnectedX: -3.86, z: 1.55, group: 'payments' });
      addTile({ id: 'members', label: membersLabel, x: 3.55, disconnectedX: 3.86, z: -0.92, group: 'memberships' });
      addTile({ id: 'modelo182', label: modelo182Label, x: 3.55, disconnectedX: 3.86, z: 0.92, group: 'modelo182' });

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

      const hubBaseOpacity = isDark ? 0.88 : 0.92;
      const hubMat = new THREE.MeshPhysicalMaterial({
        color: tintColor.clone(),
        emissive: accentColor.clone(),
        emissiveIntensity: isDark ? 0.18 : 0.06,
        roughness: 0.28,
        metalness: 0.06,
        transparent: true,
        opacity: hubBaseOpacity,
        clearcoat: 0.65,
        clearcoatRoughness: 0.22,
      });
      const hubMesh = new THREE.Mesh(hexGeo, hubMat);
      hubMesh.castShadow = true;
      hubMesh.receiveShadow = true;
      hubMesh.userData.nodeId = 'civicrm';
      hubGroup.add(hubMesh);
      pickables.push(hubMesh);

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
      hubLabelMesh.userData.nodeId = 'civicrm';
      hubGroup.add(hubLabelMesh);
      pickables.push(hubLabelMesh);

      world.add(hubGroup);
      disposables.push(hexGeo, hubMat, hubEdgesGeo, hubEdgesMat, hubLabelGeo, hubLabelMat);
      if (hubTexture) disposables.push(hubTexture);

      // Curved connector tubes and travelling ambient pulse spheres
      const flowDefs = [
        {
          nodeId: 'bizum',
          direction: 'in',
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
          nodeId: 'redsys',
          direction: 'in',
          group: 'payments',
          offset: 0.34,
          points: [
            new THREE.Vector3(-2.45, 0.04, 0),
            new THREE.Vector3(-1.82, 0.1, 0),
            new THREE.Vector3(-1.22, 0.18, 0),
          ],
        },
        {
          nodeId: 'sepa',
          direction: 'in',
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
          nodeId: 'members',
          direction: 'out',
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
          nodeId: 'modelo182',
          direction: 'out',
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
      const livePacketGeo = new THREE.SphereGeometry(0.15, 18, 18);
      const liveHaloGeo = new THREE.SphereGeometry(0.28, 18, 18);
      const rippleGeo = new THREE.RingGeometry(0.22, 0.34, 32);
      rippleGeo.rotateX(-Math.PI / 2);
      disposables.push(pulseGeo, haloGeo, livePacketGeo, liveHaloGeo, rippleGeo);

      const flowsByNode = new Map();
      const baseTubeOpacity = isDark ? 0.85 : 0.78;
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
          opacity: baseTubeOpacity,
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
          transparent: true,
          opacity: 1,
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
        const record = {
          curve,
          nodeId: def.nodeId,
          direction: def.direction,
          group: def.group,
          offset: def.offset,
          tubeMat,
          pulse,
          pulseMat,
          haloMat,
        };
        flowsByNode.set(def.nodeId, record);
        return record;
      });

      const spawnRipple = (x, y, z, color, maxScale = 3.1, duration = 0.72) => {
        const mat = new THREE.MeshBasicMaterial({
          color: color.clone(),
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(rippleGeo, mat);
        mesh.position.set(x, y, z);
        world.add(mesh);
        liveRipples.push({ mesh, mat, age: 0, duration, maxScale });
      };

      const spawnPacket = ({
        curve,
        color,
        direction,
        duration = 0.62,
        disconnectedStop = false,
        holdAtHubSec = 0,
        nextTargets = [],
        targetNodeId = null,
      }) => {
        const mat = new THREE.MeshStandardMaterial({
          color: color.clone(),
          emissive: color.clone(),
          emissiveIntensity: isDark ? 0.95 : 0.65,
          roughness: 0.2,
          metalness: 0.1,
          transparent: true,
          opacity: 1,
        });
        const haloMat = new THREE.MeshBasicMaterial({
          color: color.clone(),
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(livePacketGeo, mat);
        const halo = new THREE.Mesh(liveHaloGeo, haloMat);
        mesh.add(halo);
        curve.getPointAt(0, mesh.position);
        world.add(mesh);
        livePackets.push({
          mesh,
          mat,
          haloMat,
          curve,
          color: color.clone(),
          direction,
          progress: 0,
          duration,
          disconnectedStop,
          stallAge: 0,
          holdingAtHub: false,
          holdAge: 0,
          holdAtHubSec,
          nextTargets,
          targetNodeId,
        });
      };

      spawnSimulationRef.current = (scenario, currentMode) => {
        if (cancelled || !scenario) return;
        const isDisconnected = currentMode === 'disconnected';
        const isWarning = scenario.severity === 'warning';
        const packetColor = isDisconnected
          ? errorColor
          : (isWarning ? warningColor : accentColor);

        scenario.sources.forEach((sourceId, index) => {
          const sourceTile = tileMap.get(sourceId);
          const inboundFlow = flowsByNode.get(sourceId);
          if (!sourceTile || !inboundFlow) return;

          sourceTile.pulse = 1;
          spawnRipple(sourceTile.tileGroup.position.x, -0.02, sourceTile.z, packetColor, 2.8, 0.68);

          spawnPacket({
            curve: inboundFlow.curve,
            color: packetColor,
            direction: 'in',
            duration: 0.56 + index * 0.08,
            disconnectedStop: isDisconnected,
            holdAtHubSec: isDisconnected ? 0 : (scenario.pauseAtHubMs || 0) / 1000,
            nextTargets: !isDisconnected && index === 0 ? scenario.targets : [],
          });
        });
      };

      const raycaster = new THREE.Raycaster();
      const pointerNdc = new THREE.Vector2();
      let hoveredNodeId = null;

      const updatePointerNdc = (event) => {
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        targetPointer.x = pointerNdc.x;
        targetPointer.y = -pointerNdc.y;
        return true;
      };

      const pickNode = () => {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickables, false);
        for (let i = 0; i < hits.length; i += 1) {
          const nodeId = hits[i].object.userData?.nodeId;
          if (nodeId) return nodeId;
        }
        return null;
      };

      const handlePointerDown = (event) => {
        if (!updatePointerNdc(event)) return;
        dragState.active = true;
        dragState.moved = false;
        dragState.startX = event.clientX;
        dragState.startY = event.clientY;
        dragState.startOrbitX = targetOrbit.x;
        dragState.startOrbitY = targetOrbit.y;
        canvas.style.cursor = 'grabbing';
      };

      const handlePointerMove = (event) => {
        if (!updatePointerNdc(event)) return;
        if (dragState.active) {
          const dx = event.clientX - dragState.startX;
          const dy = event.clientY - dragState.startY;
          if (!dragState.moved && Math.hypot(dx, dy) >= 6) {
            dragState.moved = true;
          }
          if (dragState.moved) {
            targetOrbit.y = clamp(dragState.startOrbitY + dx * 0.0055, -0.42, 0.42);
            targetOrbit.x = clamp(dragState.startOrbitX + dy * 0.004, -0.2, 0.2);
          }
          return;
        }
        const hit = pickNode();
        hoveredNodeId = hit;
        canvas.style.cursor = hit ? 'pointer' : 'grab';
      };

      const handlePointerUp = (event) => {
        if (!dragState.active) return;
        const wasDrag = dragState.moved;
        dragState.active = false;
        dragState.moved = false;
        if (!wasDrag && updatePointerNdc(event)) {
          const hit = pickNode();
          if (hit) {
            triggerScenarioRef.current(hit);
          }
        }
        canvas.style.cursor = hoveredNodeId ? 'pointer' : 'grab';
      };

      const handlePointerCancel = () => {
        dragState.active = false;
        dragState.moved = false;
        canvas.style.cursor = 'grab';
      };

      const handlePointerLeave = () => {
        hoveredNodeId = null;
        dragState.active = false;
        dragState.moved = false;
        targetPointer.x = 0;
        targetPointer.y = 0;
        canvas.style.cursor = 'grab';
      };

      const handleDoubleClick = () => {
        targetOrbit.x = 0;
        targetOrbit.y = 0;
      };

      const handleResize = () => {
        if (!renderer || !container) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 440;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };

      const clock = new THREE.Clock();
      let elapsed = 0;
      let connectFactor = modeRef.current === 'connected' ? 1 : 0;

      const disposePacket = (packet) => {
        world.remove(packet.mesh);
        packet.mat.dispose();
        packet.haloMat.dispose();
      };

      const disposeRipple = (ripple) => {
        world.remove(ripple.mesh);
        ripple.mat.dispose();
      };

      const renderFrame = () => {
        const dt = Math.min(clock.getDelta(), 0.05);
        elapsed += dt;

        const isConnected = modeRef.current === 'connected';
        const targetConnect = isConnected ? 1 : 0;
        connectFactor = lerp(connectFactor, targetConnect, 0.09);

        const active = activeTopicRef.current;
        const eventId = activeEventRef.current?.id || null;
        const scenario = eventId ? FLOW_SCENARIOS[eventId] : null;
        const isWarning = scenario?.severity === 'warning' && isConnected;
        const highlightedGroups = getHighlightedGroups(active, eventId);
        const hasHighlight = highlightedGroups.size > 0;

        currentPointer.x = lerp(currentPointer.x, targetPointer.x, 0.06);
        currentPointer.y = lerp(currentPointer.y, targetPointer.y, 0.06);
        currentOrbit.x = lerp(currentOrbit.x, targetOrbit.x, 0.08);
        currentOrbit.y = lerp(currentOrbit.y, targetOrbit.y, 0.08);

        world.rotation.y = currentOrbit.y + currentPointer.x * 0.1;
        world.rotation.x = currentOrbit.x + currentPointer.y * 0.06;

        hubFlash = Math.max(0, hubFlash - dt * 2.2);
        const hubIsHovered = hoveredNodeId === 'civicrm';
        const hubIsHighlighted = highlightedGroups.has('hub');
        const hubBaseY = lerp(-0.22, -0.05, connectFactor);
        hubGroup.position.y = hubBaseY + Math.sin(elapsed * 1.4) * (0.02 + connectFactor * 0.035) + (hubIsHovered ? 0.08 : 0);

        const hubTargetColor = isWarning
          ? warningColor
          : (isConnected ? accentColor : errorColor);
        hubMat.emissive.lerp(hubTargetColor, 0.1);
        hubMat.opacity = lerp(0.42, hubBaseOpacity, connectFactor);
        hubMat.emissiveIntensity = lerp(
          hubMat.emissiveIntensity,
          (hubIsHighlighted || hubIsHovered ? (isDark ? 0.44 : 0.24) : (isDark ? 0.18 : 0.06))
            * connectFactor
            + hubFlash * 0.45,
          0.12,
        );
        hubEdgesMat.color.lerp(hubIsHighlighted ? hubTargetColor : (isConnected ? accentColor : lineColor), 0.12);
        hubEdgesMat.opacity = lerp(hubEdgesMat.opacity, hubIsHighlighted ? 0.95 : lerp(0.32, isDark ? 0.78 : 0.55, connectFactor), 0.12);

        tiles.forEach((tile) => {
          tile.pulse = Math.max(0, tile.pulse - dt * 2.4);
          const isMatch = highlightedGroups.has(tile.group);
          const isHovered = hoveredNodeId === tile.id;
          const isDimmed = hasHighlight && !isMatch && !isHovered;

          tile.tileGroup.position.x = lerp(tile.disconnectedX, tile.connectedX, connectFactor);
          const targetY = tile.baseY
            + (isMatch ? 0.11 : 0)
            + (isHovered ? 0.13 : 0)
            + tile.pulse * 0.07;
          tile.tileGroup.position.y = lerp(tile.tileGroup.position.y, targetY, 0.14);

          const tileAccent = isWarning && isMatch ? warningColor : (isConnected ? accentColor : errorColor);
          tile.bodyMat.color.lerp(isMatch || isHovered ? tintColor : basePaperColor, 0.1);
          tile.edgeMat.color.lerp(isMatch || isHovered ? tileAccent : lineColor, 0.12);
          tile.edgeMat.opacity = lerp(tile.edgeMat.opacity, isMatch || isHovered ? 0.95 : (isDimmed ? 0.28 : 0.55), 0.12);
        });

        flows.forEach((flow) => {
          const isMatch = highlightedGroups.has(flow.group);
          const isDimmed = hasHighlight && !isMatch;
          const speed = isMatch ? 0.42 : (isDimmed ? 0.12 : 0.24);
          const connectedProgress = (elapsed * speed + flow.offset) % 1;

          if (connectFactor < 0.35) {
            if (flow.direction === 'in') {
              const stalledT = 0.4 + Math.sin(elapsed * 2.8 + flow.offset * 10) * 0.04;
              flow.curve.getPointAt(stalledT, flow.pulse.position);
              flow.pulse.scale.setScalar(lerp(flow.pulse.scale.x, 0.88, 0.12));
              flow.pulseMat.opacity = lerp(flow.pulseMat.opacity, 0.72, 0.12);
              flow.pulseMat.color.lerp(errorColor, 0.12);
              flow.pulseMat.emissive.lerp(errorColor, 0.12);
              flow.haloMat.color.lerp(errorColor, 0.12);
              flow.haloMat.opacity = lerp(flow.haloMat.opacity, 0.24, 0.12);
            } else {
              flow.curve.getPointAt(0.25, flow.pulse.position);
              flow.pulseMat.opacity = lerp(flow.pulseMat.opacity, 0, 0.12);
              flow.haloMat.opacity = lerp(flow.haloMat.opacity, 0, 0.12);
            }
          } else {
            flow.curve.getPointAt(connectedProgress, flow.pulse.position);
            const targetScale = isMatch ? 1.24 : (isDimmed ? 0.8 : 1.0);
            flow.pulse.scale.setScalar(lerp(flow.pulse.scale.x, targetScale, 0.12));
            flow.pulseMat.opacity = lerp(flow.pulseMat.opacity, isDimmed ? 0.32 : 1, 0.12);
            const activePulseColor = isWarning && isMatch ? warningColor : accentColor;
            flow.pulseMat.color.lerp(isDark ? new THREE.Color(0xffffff) : activePulseColor, 0.1);
            flow.pulseMat.emissive.lerp(activePulseColor, 0.1);
            flow.haloMat.color.lerp(activePulseColor, 0.1);
            flow.haloMat.opacity = lerp(flow.haloMat.opacity, isMatch ? 0.42 : (isDimmed ? 0.08 : 0.2), 0.1);
          }

          const targetTubeColor = isConnected
            ? (isWarning && isMatch ? warningColor : accentColor)
            : mutedTubeColor;
          flow.tubeMat.color.lerp(targetTubeColor, 0.09);
          flow.tubeMat.emissive.lerp(targetTubeColor, 0.09);
          flow.tubeMat.opacity = lerp(
            flow.tubeMat.opacity,
            lerp(0.16, isMatch ? 1 : (isDimmed ? 0.25 : baseTubeOpacity), connectFactor),
            0.1,
          );
          flow.tubeMat.emissiveIntensity = lerp(
            flow.tubeMat.emissiveIntensity,
            (isMatch ? 0.52 : (isDark ? 0.22 : 0.08)) * connectFactor,
            0.1,
          );
        });

        // Update live spawned simulation packets
        for (let i = livePackets.length - 1; i >= 0; i -= 1) {
          const p = livePackets[i];

          if (p.holdingAtHub) {
            p.holdAge += dt;
            const pulseScale = 1.15 + Math.sin(p.holdAge * 16) * 0.22;
            p.mesh.scale.setScalar(pulseScale);
            p.mesh.position.set(0, hubGroup.position.y + 0.58, 0);
            if (p.holdAge >= p.holdAtHubSec) {
              p.nextTargets.forEach((targetId) => {
                const outboundFlow = flowsByNode.get(targetId);
                if (!outboundFlow) return;
                spawnPacket({
                  curve: outboundFlow.curve,
                  color: p.color,
                  direction: 'out',
                  duration: 0.56,
                  targetNodeId: targetId,
                });
              });
              disposePacket(p);
              livePackets.splice(i, 1);
            }
            continue;
          }

          if (p.disconnectedStop && p.progress >= 0.46) {
            p.stallAge += dt;
            const jitter = Math.sin(p.stallAge * 38) * 0.07;
            p.curve.getPointAt(0.46, p.mesh.position);
            p.mesh.position.z += jitter;
            p.mat.opacity = Math.max(0, 1 - p.stallAge / 0.45);
            p.haloMat.opacity = Math.max(0, 0.42 * (1 - p.stallAge / 0.45));
            if (p.stallAge <= dt * 1.5) {
              spawnRipple(p.mesh.position.x, 0.02, p.mesh.position.z, errorColor, 2.5, 0.58);
            }
            if (p.stallAge >= 0.45) {
              disposePacket(p);
              livePackets.splice(i, 1);
            }
            continue;
          }

          p.progress = Math.min(1, p.progress + dt / p.duration);
          p.curve.getPointAt(p.progress, p.mesh.position);
          p.mesh.position.y += Math.sin(p.progress * Math.PI) * 0.16;

          if (p.progress >= 1) {
            if (p.direction === 'in') {
              hubFlash = 1;
              spawnRipple(0, hubGroup.position.y + 0.04, 0, p.color, 3.8, 0.78);
              if (p.nextTargets.length > 0 && p.holdAtHubSec > 0) {
                p.holdingAtHub = true;
                p.holdAge = 0;
                continue;
              }
              p.nextTargets.forEach((targetId) => {
                const outboundFlow = flowsByNode.get(targetId);
                if (!outboundFlow) return;
                spawnPacket({
                  curve: outboundFlow.curve,
                  color: p.color,
                  direction: 'out',
                  duration: 0.56,
                  targetNodeId: targetId,
                });
              });
            } else if (p.targetNodeId) {
              const targetTile = tileMap.get(p.targetNodeId);
              if (targetTile) {
                targetTile.pulse = 1;
                const finishColor = isWarning ? successColor : p.color;
                spawnRipple(targetTile.tileGroup.position.x, -0.02, targetTile.z, finishColor, 3.0, 0.72);
              }
            }
            disposePacket(p);
            livePackets.splice(i, 1);
          }
        }

        // Update ripple rings
        for (let i = liveRipples.length - 1; i >= 0; i -= 1) {
          const r = liveRipples[i];
          r.age += dt;
          const progress = Math.min(1, r.age / r.duration);
          const eased = 1 - (1 - progress) ** 3;
          r.mesh.scale.setScalar(1 + eased * r.maxScale);
          r.mat.opacity = 0.75 * (1 - progress);
          if (progress >= 1) {
            disposeRipple(r);
            liveRipples.splice(i, 1);
          }
        }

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

      container.addEventListener('pointerdown', handlePointerDown);
      container.addEventListener('pointermove', handlePointerMove);
      container.addEventListener('pointerup', handlePointerUp);
      container.addEventListener('pointercancel', handlePointerCancel);
      container.addEventListener('pointerleave', handlePointerLeave);
      container.addEventListener('dblclick', handleDoubleClick);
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
        spawnSimulationRef.current = null;
        container.removeEventListener('pointerdown', handlePointerDown);
        container.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerup', handlePointerUp);
        container.removeEventListener('pointercancel', handlePointerCancel);
        container.removeEventListener('pointerleave', handlePointerLeave);
        container.removeEventListener('dblclick', handleDoubleClick);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
        livePackets.forEach((p) => {
          p.mat?.dispose?.();
          p.haloMat?.dispose?.();
        });
        livePackets.length = 0;
        liveRipples.forEach((r) => {
          r.mat?.dispose?.();
        });
        liveRipples.length = 0;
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
      spawnSimulationRef.current = null;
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

  const activeScenario = activeEvent ? FLOW_SCENARIOS[activeEvent.id] : null;
  const highlightedGroups = useMemo(
    () => getHighlightedGroups(activeTopic, activeEvent?.id || null),
    [activeTopic, activeEvent],
  );

  const highlightPayments = highlightedGroups.has('payments');
  const highlightMembers = highlightedGroups.has('memberships');
  const highlightModelo = highlightedGroups.has('modelo182');
  const highlightHub = highlightedGroups.has('hub');
  const hasActiveHighlight = highlightedGroups.size > 0;
  const isDisconnected = mode === 'disconnected';
  const isWarning = Boolean(activeScenario?.severity === 'warning' && !isDisconnected);

  let statusBadgeKey = isDisconnected ? 'hero.flow.badges.disconnected' : 'hero.flow.badges.connected';
  let statusBadgeVariant = isDisconnected ? 'disconnected' : 'connected';
  if (recurringActive && !isDisconnected) {
    statusBadgeKey = 'hero.flow.badges.recurring';
    statusBadgeVariant = 'connected';
  } else if (isWarning) {
    statusBadgeKey = 'hero.flow.badges.warning';
    statusBadgeVariant = 'warning';
  }

  const traceBaseKey = activeScenario
    ? `hero.flow.traces.${activeScenario.id}.${mode}`
    : null;
  const rawSteps = traceBaseKey ? t(`${traceBaseKey}.steps`, { returnObjects: true }) : [];
  const traceSteps = Array.isArray(rawSteps) ? rawSteps : [];
  const ctaLink = activeScenario ? contactHref({ topic: activeScenario.topic, lang }) : null;

  const stageClassName = [
    'hero-flow',
    webglReady ? 'hero-flow--webgl' : '',
    hasActiveHighlight ? 'hero-flow--active' : '',
    isDisconnected ? 'hero-flow--disconnected' : '',
    isWarning ? 'hero-flow--warning' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className="hero-flow-shell">
      <div className="hero-flow-toolbar">
        <div
          className="hero-flow-toggle"
          role="group"
          aria-label={t('hero.flow.modes.label', 'Modo de flujo')}
        >
          <button
            type="button"
            className={`hero-flow-toggle__btn${mode === 'connected' ? ' is-active' : ''}`}
            aria-pressed={mode === 'connected'}
            data-flow-mode="connected"
            onClick={() => handleModeChange('connected')}
          >
            {t('hero.flow.modes.connected', 'Con CiviCRM')}
          </button>
          <button
            type="button"
            className={`hero-flow-toggle__btn${mode === 'disconnected' ? ' is-active is-disconnected' : ''}`}
            aria-pressed={mode === 'disconnected'}
            data-flow-mode="disconnected"
            onClick={() => handleModeChange('disconnected')}
          >
            {t('hero.flow.modes.disconnected', 'Sin conectar')}
          </button>
        </div>
        <span className="hero-flow-hint">{t('hero.flow.hint', 'Haz click en un bloque o prueba un caso real')}</span>
      </div>

      <div
        ref={containerRef}
        className={stageClassName}
        role="region"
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

          {isDisconnected && (
            <g className="hero-flow__breaks" aria-hidden="true">
              <path d="M214 176 L226 188 M226 176 L214 188" />
              <path d="M208 234 L220 246 M220 234 L208 246" />
              <path d="M214 292 L226 304 M226 292 L214 304" />
            </g>
          )}

          <g className={`hero-flow__tile${highlightPayments ? ' is-highlighted' : ''}`} data-flow-group="payments">
            {['bizum', 'redsys', 'sepa'].map((id) => {
              const box = SVG_NODES[id];
              const label = id === 'bizum' ? 'Bizum' : (id === 'redsys' ? 'Redsys' : 'SEPA');
              const isSelected = activeEvent?.id === id;
              return (
                <g
                  key={id}
                  className={`hero-flow__node${isSelected ? ' is-selected' : ''}`}
                  role="button"
                  tabIndex={webglReady ? -1 : 0}
                  data-flow-node={id}
                  aria-label={t('hero.flow.nodeAction', { name: label, defaultValue: `Simular proceso desde ${label}` })}
                  onClick={() => runScenario(id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, id)}
                >
                  <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="10" />
                  <text x={box.textX} y={box.textY} textAnchor="middle">{label}</text>
                </g>
              );
            })}
          </g>

          <g
            className={`hero-flow__hub hero-flow__node${highlightHub ? ' is-highlighted' : ''}${activeEvent?.id === 'civicrm' ? ' is-selected' : ''}`}
            data-flow-group="hub"
            role="button"
            tabIndex={webglReady ? -1 : 0}
            data-flow-node="civicrm"
            aria-label={t('hero.flow.nodeAction', { name: 'CiviCRM', defaultValue: 'Simular proceso desde CiviCRM' })}
            onClick={() => runScenario('civicrm')}
            onKeyDown={(e) => handleNodeKeyDown(e, 'civicrm')}
          >
            <polygon points="320,174 384,210 384,270 320,306 256,270 256,210" />
            <text x="320" y="246" textAnchor="middle">CiviCRM</text>
          </g>

          <g
            className={`hero-flow__tile hero-flow__node${highlightMembers ? ' is-highlighted' : ''}${activeEvent?.id === 'members' ? ' is-selected' : ''}`}
            data-flow-group="memberships"
            role="button"
            tabIndex={webglReady ? -1 : 0}
            data-flow-node="members"
            aria-label={t('hero.flow.nodeAction', { name: membersLabel, defaultValue: `Simular proceso desde ${membersLabel}` })}
            onClick={() => runScenario('members')}
            onKeyDown={(e) => handleNodeKeyDown(e, 'members')}
          >
            <rect x={SVG_NODES.members.x} y={SVG_NODES.members.y} width={SVG_NODES.members.w} height={SVG_NODES.members.h} rx="10" />
            <text x={SVG_NODES.members.textX} y={SVG_NODES.members.textY} textAnchor="middle">{membersLabel}</text>
          </g>

          <g
            className={`hero-flow__tile hero-flow__node${highlightModelo ? ' is-highlighted' : ''}${activeEvent?.id === 'modelo182' ? ' is-selected' : ''}`}
            data-flow-group="modelo182"
            role="button"
            tabIndex={webglReady ? -1 : 0}
            data-flow-node="modelo182"
            aria-label={t('hero.flow.nodeAction', { name: modelo182Label, defaultValue: `Simular proceso desde ${modelo182Label}` })}
            onClick={() => runScenario('modelo182')}
            onKeyDown={(e) => handleNodeKeyDown(e, 'modelo182')}
          >
            <rect x={SVG_NODES.modelo182.x} y={SVG_NODES.modelo182.y} width={SVG_NODES.modelo182.w} height={SVG_NODES.modelo182.h} rx="10" />
            <text x={SVG_NODES.modelo182.textX} y={SVG_NODES.modelo182.textY} textAnchor="middle">{modelo182Label}</text>
          </g>
        </svg>

        <div ref={canvasHostRef} className="hero-flow__canvas" aria-hidden="true" />

        {webglReady && (
          <div className="hero-flow__sr-nodes">
            {FLOW_NODES.map((node) => {
              const name = getNodeLabel(node);
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => runScenario(node.id)}
                >
                  {t('hero.flow.nodeAction', { name, defaultValue: `Simular proceso desde ${name}` })}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="hero-flow-scenarios">
        <span className="hero-flow-scenarios__label">
          {t('hero.flow.scenariosLabel', 'Prueba un caso real')}:
        </span>
        <div className="hero-flow-scenarios__list">
          {SCENARIO_BUTTON_IDS.map((scenarioId) => {
            const isRecurring = scenarioId === 'recurring';
            const scenario = FLOW_SCENARIOS[scenarioId];
            const isActive = isRecurring ? recurringActive : activeEvent?.id === scenarioId;
            return (
              <button
                key={scenarioId}
                type="button"
                className={`hero-flow-chip${isActive ? ' is-active' : ''}${scenario.severity === 'warning' ? ' hero-flow-chip--warning' : ''}`}
                data-flow-scenario={scenarioId}
                aria-pressed={isActive}
                onClick={() => (isRecurring ? handleToggleRecurring() : runScenario(scenarioId))}
              >
                <span className="hero-flow-chip__dot" aria-hidden="true" />
                {t(`hero.flow.scenarios.${scenarioId}`)}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`hero-flow-trace hero-flow-trace--${statusBadgeVariant}`}
        aria-live="polite"
      >
        {!activeScenario ? (
          <div className="hero-flow-trace__idle">
            <div className="hero-flow-trace__head">
              <strong className="hero-flow-trace__title">
                {t(`hero.flow.idle.${mode}.title`)}
              </strong>
              <span className={`hero-flow-badge hero-flow-badge--${statusBadgeVariant}`}>
                {t(statusBadgeKey)}
              </span>
            </div>
            <p className="hero-flow-trace__summary">
              {t(`hero.flow.idle.${mode}.summary`)}
            </p>
          </div>
        ) : (
          <div className="hero-flow-trace__body">
            <div className="hero-flow-trace__head">
              <strong className="hero-flow-trace__title">
                {t(`${traceBaseKey}.title`)}
              </strong>
              <span className={`hero-flow-badge hero-flow-badge--${statusBadgeVariant}`}>
                {t(statusBadgeKey)}
              </span>
            </div>

            {traceSteps.length > 0 && (
              <ol className="hero-flow-steps">
                {traceSteps.map((stepText, idx) => {
                  const stateClass = idx < activeStep
                    ? 'is-done'
                    : (idx === activeStep ? 'is-current' : '');
                  return (
                    <li key={idx} className={`hero-flow-step ${stateClass}`}>
                      <span className="hero-flow-step__num" aria-hidden="true">{idx + 1}</span>
                      <span>{stepText}</span>
                    </li>
                  );
                })}
              </ol>
            )}

            {ctaLink && (
              <div className="hero-flow-trace__footer">
                <HashLink to={ctaLink} className="hero-flow-trace__cta">
                  {t('hero.flow.cta', 'Quiero automatizar esto')} <span aria-hidden="true">→</span>
                </HashLink>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
