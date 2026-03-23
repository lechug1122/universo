import * as THREE from "https://esm.sh/three@0.183.2";
import { OrbitControls } from "https://esm.sh/three@0.183.2/examples/jsm/controls/OrbitControls";

const launchButton = document.getElementById("launch-button");
const introCard = document.getElementById("intro-card");
const galaxyStage = document.getElementById("galaxy-stage");
const galaxyCanvas = document.getElementById("galaxy-canvas");
const loadingState = document.getElementById("loading-state");
const recenterButton = document.getElementById("recenter-button");

const pressedKeys = Object.create(null);
const symbols = ["\u2728", "\u2764", "\u{1F33C}", "\u{1F33B}", "\u{1F338}"];
const phraseCloudMessages = [
  "Te amo",
  "Te extrano",
  "Regresa a Huatusco",
  "Te amo mi chaparrita",
  "Te amo mi frijolito",
  "Mi flor amarilla",
  "Mi nina bonita",
  "Mi vida",
  "Mi amor",
  "Mi corazon",
  "Mi universo",
  "Mi todo",
  "Mi alegria",
  "Mi refugio",
  "Mi paz",
  "Mi sonrisa favorita",
  "Mi cielo",
  "Mi destino",
  "Mi persona favorita",
  "Mi tesoro",
  "Siempre tu",
  "Siempre juntos",
  "Mi razon bonita",
  "Mi princesa",
  "Mi chaparrita hermosa",
  "Mi frijolito lindo",
  "Contigo siempre",
  "Mi bonita casualidad",
  "Mi lugar favorito",
  "Te pienso siempre",
  "Me haces falta",
  "Mi amor eterno",
  "Mi compania favorita",
  "Mi pedacito de cielo",
  "Tus ojitos",
  "Tu sonrisa",
  "Tus abrazos",
  "Tu mirada",
  "Eres mi centro",
  "Eres mi hogar",
  "Eres mi sol",
  "Eres mi galaxia",
  "No dejo de pensarte",
  "Vuelve conmigo",
  "Siempre en mi corazon",
  "Mi bonita Marlenne"
];

const labelConfig = [
  { text: "Te amo", scale: 4.9, position: [-12, -6, 4], color: "#fff8df", glow: "#f7ca2f" },
  { text: "Te extrano", scale: 4.1, position: [8, -5.4, -1], color: "#fff8df", glow: "#f7ca2f" },
  { text: "Regresa a Huatusco", scale: 3.4, position: [-6, 1.8, 8], color: "#fff6cf", glow: "#f0b319" },
  { text: "Te amo mi chaparrita", scale: 3.1, position: [11, 7, 6], color: "#fff8df", glow: "#ffd95e" },
  { text: "Te amo mi frijolito", scale: 3.2, position: [13, -1.4, 10], color: "#fff8df", glow: "#f4c52b" },
  { text: "Mi flor amarilla", scale: 3.3, position: [-10, 8, -8], color: "#fff7d4", glow: "#ffd95e" },
  { text: "Eres mi universo", scale: 3, position: [1, 9, -12], color: "#fff8df", glow: "#f0b319" },
  { text: "Te amo", scale: 3.3, position: [-16, -8, -6], color: "#fff8df", glow: "#ffd95e" }
];

function createPlaceholderImage(title, colorA, colorB) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colorA}" />
          <stop offset="100%" stop-color="${colorB}" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" rx="46" fill="url(#bg)" />
      <circle cx="112" cy="112" r="78" fill="rgba(255,255,255,0.12)" />
      <circle cx="306" cy="86" r="42" fill="rgba(255,255,255,0.16)" />
      <path d="M0 302 C114 232 214 366 400 256 L400 400 L0 400 Z" fill="rgba(255,255,255,0.16)" />
      <text x="50%" y="46%" text-anchor="middle" fill="#fff7ff" font-size="36" font-family="Verdana" font-weight="700">Tu foto</text>
      <text x="50%" y="59%" text-anchor="middle" fill="#fff2fb" font-size="22" font-family="Verdana">${title}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// Cambia image por la ruta de tus fotos reales, por ejemplo: "images/foto-1.jpg"
const memories = [
  {
    title: "Tu sonrisa",
    note: "La chispa mas bonita",
    image: "src/img/image.png",
    radius: 11,
    height: 1.1,
    speed: 0.34,
    tiltX: 0.8,
    tiltZ: 0.4
  },
  {
    title: "Tus abrazos",
    note: "Mi lugar favorito",
    image: "src/img/WhatsApp Image 2026-03-22 at 21.58.10.jpeg",
    radius: 14,
    height: -1.2,
    speed: 0.26,
    tiltX: 0.45,
    tiltZ: -0.7
  },
  {
    title: "Tu mirada",
    note: "Donde todo se ilumina",
    image: "src/img/WhatsApp Image 2026-03-22 at 21.58.10 (1).jpeg",
    radius: 17,
    height: 1.8,
    speed: 0.2,
    tiltX: 0.3,
    tiltZ: 0.9
  },
  {
    title: "Nuestro recuerdo",
    note: "Lo volveria a vivir siempre",
    image: "src/img/WhatsApp Image 2026-03-22 at 21.58.10 (2).jpeg",
    radius: 20,
    height: -2.1,
    speed: 0.16,
    tiltX: 0.92,
    tiltZ: -0.24
  },
  {
    title: "Tu ternura",
    note: "Mi universo mas bonito",
    image: "src/img/WhatsApp Image 2026-03-22 at 21.58.10 (3).jpeg",
    radius: 23,
    height: 2.6,
    speed: 0.14,
    tiltX: -0.56,
    tiltZ: 0.52
  }
];

let galaxyApp = null;
let scenePromise = null;

function applySrgb(texture) {
  if ("colorSpace" in texture && THREE.SRGBColorSpace) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
}

function createCircleTexture(innerColor, outerColor) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  canvas.width = 128;
  canvas.height = 128;

  const gradient = context.createRadialGradient(64, 64, 6, 64, 64, 64);
  gradient.addColorStop(0, innerColor);
  gradient.addColorStop(0.35, outerColor);
  gradient.addColorStop(1, "rgba(255,255,255,0)");

  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  applySrgb(texture);
  return texture;
}

function loadImageElement(source, fallbackText) {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => {
      const fallback = new Image();
      fallback.onload = () => resolve(fallback);
      fallback.src = createPlaceholderImage(fallbackText, "#f7d14c", "#f39a16");
    };
    image.src = source.startsWith("data:") ? source : encodeURI(source);
  });
}

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function createTextSprite(text, options = {}) {
  const fontSize = options.fontSize || 126;
  const paddingX = options.paddingX || 64;
  const paddingY = options.paddingY || 46;
  const fontFamily = options.fontFamily || 'Manrope, "Segoe UI", sans-serif';

  const measureCanvas = document.createElement("canvas");
  const measureContext = measureCanvas.getContext("2d");
  measureContext.font = `${options.fontWeight || 800} ${fontSize}px ${fontFamily}`;
  const metrics = measureContext.measureText(text);

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(metrics.width + paddingX * 2);
  canvas.height = Math.ceil(fontSize * 1.5 + paddingY * 2);

  const context = canvas.getContext("2d");
  context.font = `${options.fontWeight || 800} ${fontSize}px ${fontFamily}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.lineJoin = "round";

  if (options.glow) {
    context.shadowColor = options.glow;
    context.shadowBlur = 32;
  }

  if (options.stroke) {
    context.lineWidth = options.strokeWidth || 18;
    context.strokeStyle = options.stroke;
    context.strokeText(text, canvas.width / 2, canvas.height / 2);
  }

  context.fillStyle = options.fill || "#ffffff";
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  applySrgb(texture);

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  });

  const sprite = new THREE.Sprite(material);
  const ratio = canvas.width / canvas.height;
  const scale = options.scale || 4;
  sprite.scale.set(scale * ratio, scale, 1);

  return sprite;
}

function createGlowSprite(size, colorA, colorB, opacity) {
  const texture = createCircleTexture(colorA, colorB);
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(size, size, 1);
  return sprite;
}

function createGalaxyPoints(count, maxRadius, size, rotationX) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const geometry = new THREE.BufferGeometry();

  const innerColor = new THREE.Color("#ffffff");
  const middleColor = new THREE.Color("#ffd85a");
  const outerColor = new THREE.Color("#f29c1f");

  for (let index = 0; index < count; index += 1) {
    const radius = Math.pow(Math.random(), 0.86) * maxRadius;
    const armAngle = ((index % 5) / 5) * Math.PI * 2;
    const spin = radius * 0.46;
    const angle = armAngle + spin;
    const scatter = (1 - radius / maxRadius) * 1.8 + 0.7;
    const randomX = (Math.random() - 0.5) * scatter * 2.4;
    const randomY = (Math.random() - 0.5) * scatter * 1.2;
    const randomZ = (Math.random() - 0.5) * scatter * 2.4;

    positions[index * 3] = Math.cos(angle) * radius + randomX;
    positions[index * 3 + 1] = randomY;
    positions[index * 3 + 2] = Math.sin(angle) * radius + randomZ;

    const color = innerColor.clone();
    if (radius > maxRadius * 0.18) {
      color.lerp(radius < maxRadius * 0.58 ? middleColor : outerColor, radius / maxRadius);
    }

    if (Math.random() > 0.76) {
      color.lerp(new THREE.Color("#fff1a8"), 0.55);
    }

    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size,
    map: createCircleTexture("rgba(255,255,255,1)", "rgba(255,214,87,0.4)"),
    transparent: true,
    opacity: 0.96,
    vertexColors: true,
    depthWrite: false,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geometry, material);
  points.rotation.x = rotationX;
  return points;
}

function createDeepStars(count, radius) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const geometry = new THREE.BufferGeometry();
  const color = new THREE.Color("#fdfaff");

  for (let index = 0; index < count; index += 1) {
    const distance = radius * (0.35 + Math.random() * 0.65);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[index * 3] = distance * Math.sin(phi) * Math.cos(theta);
    positions[index * 3 + 1] = distance * Math.cos(phi);
    positions[index * 3 + 2] = distance * Math.sin(phi) * Math.sin(theta);

    const intensity = 0.55 + Math.random() * 0.45;
    colors[index * 3] = color.r * intensity;
    colors[index * 3 + 1] = color.g * intensity;
    colors[index * 3 + 2] = color.b * intensity;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.16,
    map: createCircleTexture("rgba(255,255,255,1)", "rgba(255,255,255,0.15)"),
    transparent: true,
    opacity: 0.9,
    vertexColors: true,
    depthWrite: false,
    sizeAttenuation: true
  });

  return new THREE.Points(geometry, material);
}

async function createMemorySprite(memory) {
  const image = await loadImageElement(memory.image, memory.title);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  canvas.width = 640;
  canvas.height = 860;

  roundedRect(context, 18, 18, 604, 824, 40);
  context.fillStyle = "rgba(31,20,3,0.94)";
  context.fill();

  context.save();
  roundedRect(context, 48, 52, 544, 560, 28);
  context.clip();
  context.drawImage(image, 48, 52, 544, 560);
  context.restore();

  context.strokeStyle = "rgba(255,237,175,0.88)";
  context.lineWidth = 6;
  roundedRect(context, 18, 18, 604, 824, 40);
  context.stroke();

  context.fillStyle = "#fff8df";
  context.font = '700 54px Manrope, "Segoe UI", sans-serif';
  context.textAlign = "center";
  context.fillText(memory.title, 320, 680);

  context.fillStyle = "rgba(255,239,188,0.86)";
  context.font = '500 34px Manrope, "Segoe UI", sans-serif';
  context.fillText(memory.note, 320, 744);

  const texture = new THREE.CanvasTexture(canvas);
  applySrgb(texture);

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(4.2, 5.65, 1);
  sprite.position.set(memory.radius, memory.height, 0);

  const pivot = new THREE.Group();
  pivot.rotation.x = memory.tiltX;
  pivot.rotation.z = memory.tiltZ;
  pivot.userData = {
    speed: memory.speed,
    bobOffset: Math.random() * Math.PI * 2,
    bobAmount: 0.18 + Math.random() * 0.24,
    sprite
  };

  pivot.add(sprite);
  return pivot;
}

function createFloatingGroup() {
  const group = new THREE.Group();
  const animated = [];

  labelConfig.forEach((item, index) => {
    const sprite = createTextSprite(item.text, {
      scale: item.scale,
      fontSize: item.text.length > 8 ? 108 : 126,
      fill: item.color,
      stroke: "rgba(18, 10, 28, 0.65)",
      strokeWidth: 24,
      glow: item.glow
    });

    sprite.position.set(item.position[0], item.position[1], item.position[2]);
    sprite.userData = {
      baseY: item.position[1],
      speed: 0.4 + index * 0.02,
      offset: index * 0.7
    };
    animated.push(sprite);
    group.add(sprite);
  });

  phraseCloudMessages.forEach((text, index) => {
    const ring = index % 5;
    const angle = (index / phraseCloudMessages.length) * Math.PI * 2 + ring * 0.22;
    const radius = 18 + ring * 3.8 + (index % 3) * 1.2;
    const y = ((index % 9) - 4) * 1.8 + (ring - 2) * 0.35;
    const sprite = createTextSprite(text, {
      scale: 1.45 + (index % 4) * 0.18,
      fontSize: text.length > 16 ? 68 : text.length > 11 ? 78 : 88,
      fill: index % 2 === 0 ? "#fff6cf" : "#fff9e5",
      stroke: "rgba(35, 20, 3, 0.72)",
      strokeWidth: 18,
      glow: index % 3 === 0 ? "#f0b319" : "#ffd95e"
    });

    sprite.position.set(
      Math.cos(angle) * radius,
      y,
      Math.sin(angle * 1.05) * radius
    );
    sprite.userData = {
      baseY: y,
      speed: 0.28 + (index % 5) * 0.04,
      offset: index * 0.37
    };
    sprite.material.opacity = 0.92;
    animated.push(sprite);
    group.add(sprite);
  });

  for (let index = 0; index < 42; index += 1) {
    const symbol = symbols[index % symbols.length];
    const icon = createTextSprite(symbol, {
      scale: 1.35 + Math.random() * 1.2,
      fontSize: 128,
      fill: index % 2 === 0 ? "#ffe15f" : "#fff2ab",
      glow: index % 2 === 0 ? "#f2ba1b" : "#ffd95e"
    });

    const angle = (index / 42) * Math.PI * 2;
    const radius = 11 + Math.random() * 22;
    const y = (Math.random() - 0.5) * 16;
    icon.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    icon.userData = {
      baseY: y,
      speed: 0.32 + Math.random() * 0.34,
      offset: Math.random() * Math.PI * 2
    };
    animated.push(icon);
    group.add(icon);
  }

  return { group, animated };
}

function setupKeyTracking() {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    pressedKeys[key] = true;

    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
      event.preventDefault();
    }
  });

  window.addEventListener("keyup", (event) => {
    pressedKeys[event.key.toLowerCase()] = false;
  });
}

function moveCamera(delta) {
  if (!galaxyApp) {
    return;
  }

  const { camera, controls } = galaxyApp;
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();

  camera.getWorldDirection(forward);
  forward.normalize();
  right.crossVectors(forward, camera.up).normalize();

  if (pressedKeys.w || pressedKeys.arrowup) {
    move.add(forward);
  }

  if (pressedKeys.s || pressedKeys.arrowdown) {
    move.sub(forward);
  }

  if (pressedKeys.d || pressedKeys.arrowright) {
    move.add(right);
  }

  if (pressedKeys.a || pressedKeys.arrowleft) {
    move.sub(right);
  }

  if (move.lengthSq() > 0) {
    const speed = delta * Math.max(5.5, controls.getDistance() * 0.35);
    move.normalize().multiplyScalar(speed);
    camera.position.add(move);
    controls.target.add(move);
  }
}

function resizeScene() {
  if (!galaxyApp) {
    return;
  }

  const { renderer, camera } = galaxyApp;
  const width = galaxyCanvas.clientWidth;
  const height = galaxyCanvas.clientHeight;

  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function resetView() {
  if (!galaxyApp) {
    return;
  }

  galaxyApp.camera.position.set(0, 4.5, 25);
  galaxyApp.controls.target.set(0, 0, 0);
  galaxyApp.controls.update();
}

async function buildScene() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x06020a, 0.018);

  const camera = new THREE.PerspectiveCamera(
    56,
    galaxyCanvas.clientWidth / galaxyCanvas.clientHeight,
    0.1,
    300
  );
  camera.position.set(0, 4.5, 25);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(galaxyCanvas.clientWidth, galaxyCanvas.clientHeight, false);
  if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  galaxyCanvas.replaceChildren(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enablePan = true;
  controls.minDistance = 6;
  controls.maxDistance = 80;
  controls.rotateSpeed = 0.8;
  controls.zoomSpeed = 0.9;

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));

  const coreLight = new THREE.PointLight(0xffd45c, 9, 80, 2);
  coreLight.position.set(0, 0, 0);
  scene.add(coreLight);

  const galaxyGroup = new THREE.Group();
  const galaxyPoints = createGalaxyPoints(7200, 18, 0.21, 0.72);
  const dustPoints = createGalaxyPoints(2400, 12, 0.34, 0.66);
  const deepStars = createDeepStars(2400, 140);
  const outerGlow = createGlowSprite(14, "rgba(255,255,255,1)", "rgba(255,215,92,0.24)", 0.88);
  const innerGlow = createGlowSprite(7.8, "rgba(255,255,255,1)", "rgba(255,243,170,0.18)", 1);

  galaxyGroup.add(galaxyPoints);
  galaxyGroup.add(dustPoints);
  galaxyGroup.add(outerGlow);
  galaxyGroup.add(innerGlow);
  scene.add(galaxyGroup);
  scene.add(deepStars);

  const memoryPivots = await Promise.all(memories.map(createMemorySprite));
  memoryPivots.forEach((pivot) => {
    galaxyGroup.add(pivot);
  });

  const floatingLayer = createFloatingGroup();
  scene.add(floatingLayer.group);

  galaxyApp = {
    scene,
    camera,
    renderer,
    controls,
    galaxyGroup,
    galaxyPoints,
    dustPoints,
    deepStars,
    memoryPivots,
    floatingAnimated: floatingLayer.animated,
    clock: new THREE.Clock()
  };

  resizeScene();
  galaxyStage.classList.add("is-ready");
  loadingState.textContent = "Galaxia lista";

  function animate() {
    if (!galaxyApp) {
      return;
    }

    const delta = galaxyApp.clock.getDelta();
    const elapsed = galaxyApp.clock.elapsedTime;

    moveCamera(delta);

    galaxyApp.galaxyGroup.rotation.y += delta * 0.06;
    galaxyApp.galaxyPoints.rotation.y += delta * 0.045;
    galaxyApp.dustPoints.rotation.y -= delta * 0.03;
    galaxyApp.deepStars.rotation.y += delta * 0.008;

    galaxyApp.memoryPivots.forEach((pivot, index) => {
      pivot.rotation.y += delta * pivot.userData.speed;
      pivot.userData.sprite.position.y =
        memories[index].height + Math.sin(elapsed * 1.4 + pivot.userData.bobOffset) * pivot.userData.bobAmount;
    });

    galaxyApp.floatingAnimated.forEach((sprite) => {
      sprite.position.y = sprite.userData.baseY + Math.sin(elapsed * sprite.userData.speed + sprite.userData.offset) * 0.18;
    });

    galaxyApp.controls.update();
    galaxyApp.renderer.render(galaxyApp.scene, galaxyApp.camera);
    requestAnimationFrame(animate);
  }

  animate();
}

function ensureScene() {
  if (!scenePromise) {
    scenePromise = buildScene();
  }

  return scenePromise;
}

function launchGalaxy() {
  if (galaxyStage.classList.contains("is-live")) {
    return;
  }

  launchButton.disabled = true;
  launchButton.textContent = "Entrando...";
  introCard.classList.add("is-hidden");
  galaxyStage.classList.add("is-visible", "is-bursting", "is-live");

  window.setTimeout(() => {
    galaxyStage.classList.remove("is-bursting");
  }, 1300);

  ensureScene();
  galaxyStage.scrollIntoView({ behavior: "smooth", block: "center" });
}

setupKeyTracking();
launchButton.addEventListener("click", launchGalaxy);
recenterButton.addEventListener("click", resetView);
window.addEventListener("resize", resizeScene);
