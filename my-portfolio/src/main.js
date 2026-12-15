import * as THREE from 'three';
import { loadModel } from './objects.js';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';

const BASE = import.meta.env.BASE_URL;

// ============================================================
// GAME DATA — this is the only part you need to edit.
//
// type: 'model' -> FBX file (like the phone)
//       'icon'  -> PNG on a plane (put the file in public/Images/)
//       'box'   -> placeholder cube (swap to 'icon' or 'model' later)
//
// position: [x, y, z]   size: rough world size (also sets label height)
// images:   screenshots shown on the LEFT panel
// links:    buttons shown on the RIGHT panel
// ============================================================
const games = [
  {
    id: 'phone',
    title: 'PHONE GAME',
    type: 'model',
    model: `${BASE}Models/Phone.fbx`,
    modelScale: 0.01,
    led: true, // attaches the blinking red LED
    position: [3.5, 1.5, -5],
    size: 2,
    description: 'Short description of this game goes here. What it is, what you did on it, the tools used.',
    images: [`${BASE}Images/phone1.png`, `${BASE}Images/phone2.png`],
    links: [
      { label: 'PLAY ON ITCH.IO', url: 'https://jbatiger.itch.io/dead-line' },
      { label: 'MORE INFO', url: 'https://github.com/Josh-Alsybury' }
    ]
  },
  {
    id: 'game2',
    title: 'Rhythm Realms',          // swap for the real game name
    type: 'icon',
    icon: `${BASE}Images/ICON_big.png`,
    position: [-4.5, 0.5, -7],
    size: 3,
    description: 'Description for game two.',
    images: [`${BASE}Images/game2_1.png`],
    links: [
      { label: 'PLAY', url: 'https://example.com' },
      { label: 'MORE INFO', url: 'https://showcase.setu.ie/C00285802/index.html' }
    ]
  },
  {
    id: 'game3',
    title: 'GAME THREE',
    type: 'box',
    color: 0xffaa00,
    position: [1, 4, -11],
    size: 1.5,
    description: 'Description for game three.',
    images: [`${BASE}Images/game3_1.png`],
    links: [{ label: 'PLAY', url: 'https://example.com' }]
  },
  {
    id: 'game4',
    title: 'GAME FOUR',
    type: 'box', // change to 'icon' and add  icon: `${BASE}Images/game4_icon.png`
    color: 0xff00ff,
    position: [-9, 4, -12],
    size: 1.5,
    description: 'Description for game four.',
    images: [`${BASE}Images/game4_1.png`],
    links: [{ label: 'PLAY', url: 'https://example.com' }]
  },
  {
    id: 'game5',
    title: 'GAME FIVE',
    type: 'box',
    color: 0x66ff66,
    position: [9, -1.5, -10],
    size: 1.5,
    description: 'Description for game five.',
    images: [`${BASE}Images/game5_1.png`],
    links: [{ label: 'PLAY', url: 'https://example.com' }]
  }
];

// ============================================================
// SCENE / CAMERA / RENDERERS
// ============================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x00001a);
scene.fog = new THREE.FogExp2(0x00001a, 0.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const initialCameraPosition = new THREE.Vector3(0, 0, 8);
camera.position.copy(initialCameraPosition);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(0.4);
renderer.domElement.style.imageRendering = 'pixelated';
document.body.appendChild(renderer.domElement);

const cssRenderer = new CSS3DRenderer();
cssRenderer.setSize(window.innerWidth, window.innerHeight);
cssRenderer.domElement.style.position = 'absolute';
cssRenderer.domElement.style.top = '0';
cssRenderer.domElement.style.left = '0';
cssRenderer.domElement.style.pointerEvents = 'none';
document.body.appendChild(cssRenderer.domElement);

// ============================================================
// LIGHTING (ambient bumped up so dark models are visible)
// ============================================================
scene.add(new THREE.AmbientLight(0x2a2a4e, 3));

const cyanLight = new THREE.DirectionalLight(0x00ffff, 1.5);
cyanLight.position.set(5, 10, 5);
scene.add(cyanLight);

const pinkLight = new THREE.PointLight(0xff00ff, 2, 50);
pinkLight.position.set(-5, 5, 5);
scene.add(pinkLight);

// ============================================================
// RED BLINKING LED (attached to the phone when it loads)
// ============================================================
const led = new THREE.Mesh(
  new THREE.SphereGeometry(0.1, 8, 8),
  new THREE.MeshBasicMaterial({ color: 0xff0000 })
);

// ============================================================
// BACK BUTTON
// ============================================================
const backButtonMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(1.5, 0.6),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
);
backButtonMesh.visible = false;
scene.add(backButtonMesh);

// ============================================================
// GAME OBJECTS
// ============================================================
const clickableObjects = [backButtonMesh];

function registerGame(game, obj) {
  game.object = obj;
  game.baseScale = obj.scale.clone();
  clickableObjects.push(obj);
}

// make dark FBX materials glow a little so they read against the dark bg
const MODEL_GLOW = 0x1a4a5a;
function addGlow(model) {
  model.traverse((child) => {
    if (!child.isMesh) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    mats.forEach((m) => {
      if (m && m.emissive) {
        m.emissive.set(MODEL_GLOW);
        m.emissiveIntensity = 1;
      }
    });
  });
}

function createGameObject(game) {
  const [x, y, z] = game.position;

  if (game.type === 'model') {
    loadModel(game.model, scene, { position: game.position, scale: game.modelScale ?? 0.01 })
      .then((model) => {
        model.position.set(x, y, z);
        model.scale.setScalar(game.modelScale ?? 0.01);
        addGlow(model);

        if (game.led) {
          model.add(led);
          led.scale.set(100, 100, 100);
          led.position.set(70.8, 90.0, -40);
        }

        registerGame(game, model);
      })
      .catch((err) => console.error(`Failed to load ${game.model}:`, err));
    return;
  }

  let obj;

if (game.type === 'icon') {
  const tex = new THREE.TextureLoader().load(game.icon, (t) => {
    const aspect = t.image.width / t.image.height;   // 168/256 ≈ 0.66
    obj.scale.set(aspect, 1, 1);
    game.baseScale.copy(obj.scale);
  });
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  obj = new THREE.Mesh(
    new THREE.PlaneGeometry(game.size, game.size),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
} else {
    obj = new THREE.Mesh(
      new THREE.BoxGeometry(game.size, game.size, game.size),
      new THREE.MeshToonMaterial({
        color: game.color,
        emissive: game.color,
        emissiveIntensity: 0.4
      })
    );
  }

  obj.position.set(x, y, z);
  scene.add(obj);
  registerGame(game, obj);
}

// floating title under each object
function createLabel(game) {
  const div = document.createElement('div');
  div.textContent = game.title;
  div.style.cssText = `
    color: #00ffff; font-family: monospace; font-size: 28px; letter-spacing: 3px;
    text-shadow: 0 0 8px #00ffff; white-space: nowrap; opacity: 0.8;
    pointer-events: none; user-select: none;
  `;
  const label = new CSS3DObject(div);
  label.scale.set(0.012, 0.012, 0.012);
  label.position.set(game.position[0], game.position[1] - (game.size * 0.5 + 0.8), game.position[2]);
  scene.add(label);
}

games.forEach((game, i) => {
  game.phase = i * 1.7; // so they don't all bob in sync
  createGameObject(game);
  createLabel(game);
});

// walk up from a hit mesh to find which game it belongs to
function findGame(hitObject) {
  let o = hitObject;
  while (o) {
    const game = games.find((g) => g.object === o);
    if (game) return game;
    o = o.parent;
  }
  return null;
}

// ============================================================
// PANELS (one left + one right, reused for every game)
// ============================================================
const panelBase = `
  width: 300px; height: 400px; box-sizing: border-box; padding: 16px;
  background: rgba(0, 20, 120, 0.55); border: 2px solid #00ffff;
  color: white; font-family: monospace; overflow-y: auto;
  pointer-events: auto;
`;

const leftDiv = document.createElement('div');
leftDiv.className = 'panel';
leftDiv.style.cssText = panelBase + 'display:flex; flex-direction:column; gap:10px;';

const rightDiv = document.createElement('div');
rightDiv.className = 'panel';
rightDiv.style.cssText = panelBase;

const leftPanel = new CSS3DObject(leftDiv);
const rightPanel = new CSS3DObject(rightDiv);
for (const p of [leftPanel, rightPanel]) {
  p.scale.set(0.008, 0.008, 0.008);
  p.visible = false;
  scene.add(p);
}
leftPanel.rotation.y = Math.PI / 6;
rightPanel.rotation.y = -Math.PI / 6;

function fillPanels(game) {
  leftDiv.innerHTML = game.images
    .map(
      (src) =>
        `<img src="${src}" style="width:100%; image-rendering:pixelated; border:1px solid #00ffff;" alt="${game.title} screenshot">`
    )
    .join('');

  rightDiv.innerHTML = `
    <h2 style="margin:0 0 12px; font-size:20px; letter-spacing:2px; color:#00ffff;">${game.title}</h2>
    <p style="margin:0 0 18px; font-size:14px; line-height:1.5;">${game.description}</p>
    ${game.links
      .map(
        (l) => `<a href="${l.url}" target="_blank" rel="noopener"
          style="display:block; margin-bottom:8px; padding:10px; text-align:center; letter-spacing:2px;
                 background:#ff00ff; color:white; text-decoration:none; border:2px solid white;">
          ${l.label}</a>`
      )
      .join('')}
  `;
}

function positionPanels(pos) {
  leftPanel.position.set(pos.x - 3.5, pos.y + 0.5, pos.z);
  rightPanel.position.set(pos.x + 3.5, pos.y + 0.5, pos.z);
}

// ============================================================
// CAMERA STATE
// ============================================================
let cameraTargetPosition = null;
let activeGame = null;
let hoveredGame = null;
let mouseX = 0;
let mouseY = 0;

function focusGame(game) {
  activeGame = game;

  const pos = new THREE.Vector3(...game.position);
  fillPanels(game);
  positionPanels(pos);
  leftPanel.visible = true;
  rightPanel.visible = true;

  cameraTargetPosition = pos.clone().add(new THREE.Vector3(0, 0, 4));
  backButtonMesh.visible = true;
}

function resetCamera() {
  activeGame = null;
  cameraTargetPosition = initialCameraPosition.clone();
  backButtonMesh.visible = false;
  leftPanel.visible = false;
  rightPanel.visible = false;
}

// ============================================================
// INPUT
// ============================================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// only raycast things that are actually visible (hidden back button
// would otherwise still be hittable)
function castAt(clientX, clientY) {
  mouse.x = (clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const targets = clickableObjects.filter((o) => o.visible);
  return raycaster.intersectObjects(targets, true);
}

document.addEventListener('click', (event) => {
  // clicks on the HTML panels (links, scrolling) shouldn't touch the 3D scene
  if (event.target.closest('.panel')) return;

  const hits = castAt(event.clientX, event.clientY);

  if (hits.length === 0) {
    if (activeGame) resetCamera();
    return;
  }

  const target = hits[0].object;

  if (target === backButtonMesh) {
    resetCamera();
    return;
  }

  const game = findGame(target);
  if (game) focusGame(game);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeGame) resetCamera();
});

document.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;

  const hits = castAt(event.clientX, event.clientY);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  hoveredGame = hits.length > 0 ? findGame(hits[0].object) : null;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  cssRenderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================================
// BACKGROUND: STARS + RISING DUST
// ============================================================
const starCount = 2000;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount * 3; i++) {
  starPositions[i] = (Math.random() - 0.5) * 200;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
scene.add(
  new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.1, transparent: true, opacity: 0.8 })
  )
);

const dustCount = 250;
const dustPositions = new Float32Array(dustCount * 3);
const dustSpeeds = new Float32Array(dustCount);
for (let i = 0; i < dustCount; i++) {
  dustPositions[i * 3] = (Math.random() - 0.5) * 40;
  dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
  dustPositions[i * 3 + 2] = -Math.random() * 25;
  dustSpeeds[i] = 0.005 + Math.random() * 0.015;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
scene.add(
  new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0x66ffff, size: 0.12, transparent: true, opacity: 0.5 })
  )
);

// ============================================================
// ANIMATE
// ============================================================
const lookTarget = new THREE.Vector3();
const forward = new THREE.Vector3();
const scaleTarget = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const t = performance.now() * 0.001;

  // per-game motion: bob + spin + hover scale
  for (const game of games) {
    const obj = game.object;
    if (!obj) continue;

    obj.position.y = game.position[1] + Math.sin(t * 1.2 + game.phase) * 0.2;

    if (game.type === 'icon') {
      obj.rotation.y = Math.sin(t * 0.8 + game.phase) * 0.5; // sway so it never goes edge-on
    } else if (game.type === 'model') {
      obj.rotation.y += 0.01;
    } else {
      obj.rotation.x += 0.006;
      obj.rotation.y += 0.01;
    }

    const factor = game === hoveredGame ? 1.15 : 1;
    scaleTarget.copy(game.baseScale).multiplyScalar(factor);
    obj.scale.lerp(scaleTarget, 0.15);
  }

  // dust drifts upward and wraps
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3 + 1] += dustSpeeds[i];
    if (dustPositions[i * 3 + 1] > 10) dustPositions[i * 3 + 1] = -10;
  }
  dustGeo.attributes.position.needsUpdate = true;

  // camera fly-to
  if (cameraTargetPosition) {
    camera.position.lerp(cameraTargetPosition, 0.08);
    if (camera.position.distanceTo(cameraTargetPosition) < 0.05) {
      camera.position.copy(cameraTargetPosition);
      cameraTargetPosition = null;
    }
  }

  // LED blink
  const blink = Math.sin(Date.now() * 0.005) > 0;
  led.material.color.setHex(blink ? 0xff0000 : 0x330000);

  if (!activeGame) {
    camera.position.x += (mouseX * 2 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 2 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, -10);
  } else {
    lookTarget.set(...activeGame.position);
    camera.lookAt(lookTarget);

    camera.getWorldDirection(forward);
    backButtonMesh.position
      .copy(camera.position)
      .add(forward.multiplyScalar(2))
      .add(new THREE.Vector3(0, -1.2, 0));
    backButtonMesh.lookAt(camera.position);
  }

  renderer.render(scene, camera);
  cssRenderer.render(scene, camera);
}

animate();