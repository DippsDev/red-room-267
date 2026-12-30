import * as THREE from 'three';

// Units are metres. The tabletop is y = 0 and the visitor sits at +z, facing the empty chair.
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const v2 = (x, y) => new THREE.Vector2(x, y);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// One entry per scene: 19:00, 20:00, 21:00, 23:00, 01:00.
const KEYS = [
  { eye: v3(0.28, 0.3, 1.0), at: v3(0, 0.13, -0.1), red: 0.25, wax: 1 },
  { eye: v3(-0.42, 0.3, 0.98), at: v3(0.06, 0.09, -0.08), red: 0.7, wax: 0.86 },
  { eye: v3(0, 0.56, 1.02), at: v3(0, 0.02, 0.06), red: 1, wax: 0.68 },
  { eye: v3(0.4, 0.17, 0.86), at: v3(-0.02, 0.1, -0.2), red: 1.7, wax: 0.4 },
  { eye: v3(0.1, 0.36, 1.22), at: v3(0, 0.12, -0.5), red: 0.6, wax: 0.24 },
];
const CLOCHES = [v3(-0.34, 0, 0.12), v3(0, 0, 0.32), v3(0.34, 0, 0.12)];
const WAX_HEIGHT = 0.2;

export async function start(canvas, clock, signal) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 760px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.localClippingEnabled = true;
  let pixelRatio = Math.min(devicePixelRatio, 2);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080203);
  scene.environment = roomReflections(renderer);
  scene.environmentIntensity = 0.35;
  // Polished things need stronger reflections than cloth does, so they carry their own copy.
  silver.envMap = scene.environment;
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 12);

  const curtainLight = buildRoom(scene);
  buildTable(scene);
  const candles = [v3(0, 0, -0.1), v3(-0.2, 0, -0.2), v3(0.19, 0, -0.17)].map((p, i) => buildCandle(scene, p, i, small));
  const glasses = [v3(0.2, 0, 0.1), v3(-0.17, 0, -0.38)].map((p) => buildGlass(scene, p));
  const cloches = CLOCHES.map((p) => buildCloche(scene, p));
  const match = buildMatch(scene);

  const sections = [...document.querySelectorAll('[data-hour]')];
  const courses = [...document.querySelectorAll('[data-course]')];
  let stops, courseTops;

  function measure() {
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    stops = sections.map((el) => ({
      hour: Number(el.dataset.hour),
      from: top(el),
      to: Math.max(top(el), top(el) + el.offsetHeight - innerHeight),
    }));
    courseTops = courses.map(top);

    const { clientWidth: w, clientHeight: h } = canvas;
    const portrait = w < h || w <= 760;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = portrait ? 52 : 38;
    // Shift the picture away from the text: right on wide screens, up on phones.
    camera.setViewOffset(w, h, portrait ? 0 : -w * 0.17, portrait ? h * 0.17 : 0, w, h);
  }

  // Holds on each scene while its text is on screen, and moves on during the gap between them.
  function sceneAt(y) {
    for (let i = stops.length - 1; i > 0; i--) {
      if (y >= stops[i].from) return i;
      if (y > stops[i - 1].to) return i - 1 + (y - stops[i - 1].to) / (stops[i].from - stops[i - 1].to);
    }
    return 0;
  }

  const eye = v3(0, 0, 0);
  const at = v3(0, 0, 0);

  function pose(t, y, seconds, lit, spark = 0) {
    const i = Math.min(Math.floor(t), KEYS.length - 2);
    const k = smoothstep(t - i, 0, 1);
    const [a, b] = [KEYS[i], KEYS[i + 1]];

    const lift = courseTops.map((top) => smoothstep(y, top - innerHeight * 0.35, top + innerHeight * 0.25));
    const focus = clamp(2 - Math.abs(t - 2) * 2, 0, 1) * (-0.13 + (lift[1] + lift[2]) * 0.13);
    eye.lerpVectors(a.eye, b.eye, k);
    at.lerpVectors(a.at, b.at, k);
    camera.position.set(eye.x + focus, eye.y, eye.z);
    if (camera.aspect < 1) camera.position.sub(at).multiplyScalar(1.12).add(at);
    camera.lookAt(at.x + focus, at.y, at.z);

    const wax = lerp(a.wax, b.wax, k);
    const side = smoothstep(t, 0.35, 0.95) * (1 - smoothstep(t, 3.35, 3.9));
    candles.forEach((candle, n) => candle.set(wax * (n ? 0.8 : 1), n ? side : lit, seconds, n ? 0 : spark));
    curtainLight.intensity = lerp(a.red, b.red, k) * 9 * lit;

    const pour = smoothstep(t, 0.45, 1);
    glasses.forEach((glass) => glass.set(pour, t > 0.45 && t < 0.98, 1 - 0.7 * smoothstep(t, 2.4, 4)));
    cloches.forEach((cloche, n) => cloche.set(lift[n], (1 - smoothstep(t, 2.3, 2.9)), seconds));

    const minutes = Math.round(lerp(stops[i].hour, stops[i + 1].hour, t - i) * 60);
    clock.textContent = `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  }

  measure();
  const watcher = new ResizeObserver(() => { measure(); if (still) drawStill(); });
  watcher.observe(document.body);
  watcher.observe(canvas);
  document.fonts.ready.then(() => signal.aborted || measure());
  signal.addEventListener('abort', () => {
    watcher.disconnect();
    renderer.setAnimationLoop(null);
    renderer.dispose();
  });

  function drawStill() {
    match.visible = false;
    pose(1, 0, 0, 1);
    clock.textContent = '';
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  if (still) return drawStill();

  // Compiles in the background, so the page stays responsive before the match strikes.
  pose(0, 0, 0, 0);
  await renderer.compileAsync(scene, camera);
  if (signal.aborted) return;

  let y = scrollY;
  let last = performance.now();
  let elapsed = 0;
  let slow = 0;
  let count = 0;
  renderer.setAnimationLoop((now) => {
    const frame = now - last;
    const dt = Math.min(frame / 1000, 0.1);
    last = now;
    elapsed += dt;
    y = lerp(y, scrollY, 1 - Math.exp(-7 * dt));

    // The match strikes at 0.4 s and the wick catches at 1.2 s. Skipped when arriving mid-page.
    const intro = scrollY > innerHeight ? 9 : elapsed;
    const lit = smoothstep(intro, 1.2, 2.6);
    const spark = match.strike(intro, KEYS[0].wax * WAX_HEIGHT);
    pose(sceneAt(y), y, elapsed, lit, spark);
    renderer.shadowMap.needsUpdate = count++ % 3 === 0; // Six passes each time, and flicker hides the gap.
    renderer.render(scene, camera);

    // Give up sharpness before smoothness on weaker phones.
    slow = frame > 28 && frame < 250 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && pixelRatio > 0.75) {
      pixelRatio = Math.max(0.75, pixelRatio * 0.75);
      slow = 0;
      measure();
    }
  });
}

function mesh(parent, geometry, material, position = v3(0, 0, 0), shadow = true) {
  const m = new THREE.Mesh(geometry, material);
  m.position.copy(position);
  m.castShadow = m.receiveShadow = shadow;
  parent.add(m);
  return m;
}

const lathe = (points, segments = 64) => new THREE.LatheGeometry(points.map(([x, y]) => v2(x, y)), segments);
const silver = new THREE.MeshStandardMaterial({ color: 0xd8d0c6, metalness: 1, roughness: 0.2, envMapIntensity: 1.5 });
const brass = new THREE.MeshStandardMaterial({ color: 0x9a6a38, metalness: 1, roughness: 0.34 });
const china = new THREE.MeshStandardMaterial({ color: 0xe9e0d2, roughness: 0.28 });
const velvet = new THREE.MeshPhysicalMaterial({
  color: 0x5c0a12, roughness: 0.85, sheen: 1, sheenColor: 0xc02a30, sheenRoughness: 0.45, side: THREE.DoubleSide,
});

// A tiny dark red room with a few warm lamps, only ever seen as reflections in silver and glass.
function roomReflections(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x2a0a08);
  const lamp = (x, y, z, w, h, color, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  lamp(-3, 2, 1.5, 0.7, 2.4, 0xffa050, 7);
  lamp(3.2, 1.6, -1, 0.5, 2, 0xffa050, 6);
  lamp(0, 1.5, -4, 6, 3, 0xa04a34, 0.5);
  lamp(0.6, 3, 3, 1.6, 0.5, 0xffc890, 4);
  lamp(0, 4, 0.5, 5, 4, 0xffb888, 0.55);
  lamp(0, 0.4, 4, 7, 1.2, 0xd88a5c, 0.4);
  lamp(0, -2, 0, 7, 7, 0xffa860, 0.45);
  const generator = new THREE.PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.02);
  generator.dispose();
  return texture;
}

function buildRoom(scene) {
  const curtain = new THREE.PlaneGeometry(1, 3, 420, 24);
  const p = curtain.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5;
    const h = p.getY(i) + 1.5;
    const angle = lerp(-1.75, 1.75, u);
    const wave = u * 230 + Math.sin(u * 31) * 1.6;
    const fold = Math.sin(wave) * 0.07 + Math.sin(wave * 0.37 + 1) * 0.05 + Math.sin(h * 1.3 + u * 40) * 0.012;
    const r = 2.35 + fold;
    p.setXYZ(i, Math.sin(angle) * r, h - 0.75, -Math.cos(angle) * r + 0.5);
  }
  curtain.computeVertexNormals();
  mesh(scene, curtain, velvet, undefined, false);

  const floor = mesh(scene, new THREE.CircleGeometry(4, 48), new THREE.MeshStandardMaterial({ color: 0x1a0807, roughness: 0.5 }), v3(0, -0.75, 0));
  floor.rotation.x = -Math.PI / 2;

  const light = new THREE.SpotLight(0xff3a2c, 0, 6, 0.95, 1, 1.6);
  light.position.set(0.3, 2.1, -0.2);
  light.target.position.set(0, 0.2, -1.9);
  scene.add(light, light.target);

  const chair = new THREE.Group();
  chair.position.set(0, -0.75, -0.98);
  scene.add(chair);
  const panel = (w, h, d, radius) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, h - radius)
      .quadraticCurveTo(w / 2, h, 0, h).quadraticCurveTo(-w / 2, h, -w / 2, h - radius);
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 6, curveSegments: 32 });
  };
  const wood = new THREE.MeshStandardMaterial({ color: 0x2a120b, roughness: 0.35 });
  mesh(chair, panel(0.5, 0.72, 0.02, 0.16), wood, v3(0, 0.44, -0.05)).rotation.x = -0.1;
  mesh(chair, panel(0.42, 0.62, 0.03, 0.14), velvet, v3(0, 0.48, -0.015)).rotation.x = -0.1;
  mesh(chair, new THREE.CylinderGeometry(0.26, 0.25, 0.09, 40), velvet, v3(0, 0.45, 0.2));
  for (const [x, z] of [[-0.19, 0], [0.19, 0], [-0.17, 0.36], [0.17, 0.36]])
    mesh(chair, new THREE.CylinderGeometry(0.018, 0.012, 0.44, 12), wood, v3(x, 0.22, z));
  return light;
}

function linenTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) {
    g.fillStyle = `rgba(255,255,255,${0.1 + Math.random() * 0.3})`;
    g.fillRect(i, 0, 1, 256);
    g.fillStyle = `rgba(0,0,0,${0.1 + Math.random() * 0.3})`;
    g.fillRect(0, i, 256, 1);
  }
  const texture = new THREE.CanvasTexture(c);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 9);
  texture.anisotropy = 8;
  return texture;
}

function buildTable(scene) {
  const R = 0.64;
  const rings = 60;
  const around = 220;
  const positions = [];
  const uvs = [];
  const index = [];
  for (let r = 0; r <= rings; r++) {
    const s = (r / rings) * 1.2;
    const hang = Math.max(0, s - R);
    for (let a = 0; a <= around; a++) {
      const angle = (a / around) * Math.PI * 2;
      const fold = Math.sin(angle * 14 + Math.sin(angle * 3) * 1.5) * Math.min(hang, 0.35) * 0.16;
      const radius = Math.min(s, R) + (1 - Math.exp(-hang * 30)) * 0.02 + fold;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;
      positions.push(x, hang ? -hang + (1 - Math.exp(-hang * 30)) * 0.02 : 0, z);
      uvs.push(Math.sin(angle) * s, Math.cos(angle) * s);
      if (r < rings && a < around) {
        const n = r * (around + 1) + a;
        index.push(n, n + around + 1, n + 1, n + 1, n + around + 1, n + around + 2);
      }
    }
  }
  const cloth = new THREE.BufferGeometry();
  cloth.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  cloth.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  cloth.setIndex(index);
  cloth.computeVertexNormals();
  const linen = mesh(scene, cloth, new THREE.MeshStandardMaterial({
    color: 0xcfbfa8, roughness: 0.95, bumpMap: linenTexture(), bumpScale: 0.6, side: THREE.DoubleSide,
  }));
  linen.castShadow = false;

  const plate = lathe([[0, 0.004], [0.075, 0.004], [0.085, 0.008], [0.128, 0.018], [0.131, 0.02], [0.129, 0.0215], [0.084, 0.012], [0.074, 0.008], [0, 0.008]], 96);
  for (const at of [...CLOCHES, v3(0, 0, -0.4)]) mesh(scene, plate, china, at);

  for (const [z, turn] of [[0.32, 0], [-0.4, Math.PI]]) {
    const setting = new THREE.Group();
    setting.position.set(0, 0.003, z);
    setting.rotation.y = turn;
    scene.add(setting);
    cutlery(setting, forkShape(), -0.165);
    cutlery(setting, knifeShape(), 0.165);
  }
}

function cutlery(parent, shape, x) {
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.0012, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 3, curveSegments: 10 });
  mesh(parent, geometry, silver, v3(x, 0, 0.1)).rotation.x = -Math.PI / 2;
}

function knifeShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.004, 0).lineTo(0.005, 0).lineTo(0.0045, 0.09).lineTo(0.009, 0.1)
    .quadraticCurveTo(0.012, 0.17, -0.003, 0.205).lineTo(-0.004, 0);
  return s;
}

function forkShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.005, 0).lineTo(0.005, 0).lineTo(0.003, 0.11).quadraticCurveTo(0.012, 0.125, 0.012, 0.145);
  for (let i = 0; i < 4; i++) {
    const right = 0.012 - i * 0.0066;
    s.lineTo(right, 0.19).lineTo(right - 0.0042, 0.19).lineTo(right - 0.0042, 0.147);
    if (i < 3) s.lineTo(right - 0.0066, 0.147);
  }
  s.quadraticCurveTo(-0.012, 0.125, -0.003, 0.11).lineTo(-0.005, 0);
  return s;
}

const flameMaterial = (seed) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { time: { value: 0 }, power: { value: 1 }, seed: { value: seed } },
  vertexShader: `
    varying vec2 p;
    void main() {
      p = uv;
      vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.);
      vec2 size = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
      c.xy += position.xy * size;
      gl_Position = projectionMatrix * c;
    }`,
  fragmentShader: `
    varying vec2 p; uniform float time, power, seed;
    void main() {
      float y = p.y;
      float x = p.x - .5;
      x += (sin(time * 3.1 + seed + y * 3.) * .05 + sin(time * 7.3 + seed * 2.) * .02) * y * y;
      float width = .36 * pow(max(y, 0.), .42) * pow(max(1. - y, 0.), .8);
      float body = smoothstep(width, width * .35, abs(x)) * step(.001, width);
      float core = smoothstep(width * .8, 0., abs(x)) * smoothstep(0., .35, y);
      vec3 color = mix(vec3(1., .3, .05), vec3(1., .78, .4), core) * (1.2 + core * 1.6);
      color = mix(vec3(.12, .2, .7), color, smoothstep(.02, .24, y));
      gl_FragColor = vec4(color * body * power, body * power);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});

let glowTexture;
function glow(parent, size, color) {
  if (!glowTexture) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 10; i++) fill.addColorStop(i / 10, `rgba(255,255,255,${(1 - i / 10) ** 3})`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 128, 128);
    glowTexture = new THREE.CanvasTexture(c);
  }
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color, blending: THREE.AdditiveBlending, depthWrite: false }));
  sprite.scale.setScalar(size);
  parent.add(sprite);
  return sprite;
}

function buildCandle(scene, position, n, small) {
  const group = new THREE.Group();
  group.position.copy(position);
  scene.add(group);
  const holderHeight = n ? 0.045 : 0.075;
  mesh(group, lathe([[0, 0], [0.045, 0], [0.047, 0.004], [0.03, 0.009], [0.009, 0.014], [0.007, holderHeight - 0.02], [0.016, holderHeight - 0.012], [0.018, holderHeight], [0.0125, holderHeight]]), brass);

  const waxMaterial = new THREE.MeshStandardMaterial({ color: 0xe6d3b4, roughness: 0.55, emissive: 0xff7a2a, emissiveIntensity: 0 });
  // Light passes through the top of the wax, so it glows there and fades downwards.
  waxMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float waxY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwaxY = position.y;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float waxY;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= pow(clamp(waxY, 0., 1.), 5.);');
  };
  const wax = mesh(group, new THREE.CylinderGeometry(0.0105, 0.012, 1, 28, 12).translate(0, 0.5, 0), waxMaterial, v3(0, holderHeight - 0.004, 0));
  wax.castShadow = false; // The flame sits on it, so its shadow would swallow the table.
  const wick = mesh(group, new THREE.CylinderGeometry(0.0009, 0.0009, 0.012, 6), new THREE.MeshBasicMaterial({ color: 0x120804 }), undefined, false);
  const flame = mesh(group, new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), flameMaterial(n * 5), undefined, false);
  flame.frustumCulled = false;
  const halo = glow(group, 0.5, 0xff7a30);

  const light = new THREE.PointLight(0xffa862, 0, 5, 1.7);
  if (!n) {
    light.castShadow = true;
    light.shadow.mapSize.setScalar(small ? 512 : 1024);
    light.shadow.camera.near = 0.03;
    light.shadow.radius = 5;
    light.shadow.bias = -0.002;
    light.shadow.normalBias = 0.004;
  }
  group.add(light);

  return {
    set(level, lit, seconds, spark) {
      const height = WAX_HEIGHT * level;
      const top = holderHeight - 0.004 + height;
      const s = seconds + n * 7;
      const flicker = 0.92 + 0.05 * Math.sin(s * 5.1) * Math.sin(s * 2.3) + 0.03 * Math.sin(s * 11.7);
      wax.scale.y = height;
      wick.position.y = top + 0.005;
      flame.position.y = top + 0.003;
      flame.scale.set(0.026, 0.052 * lit * flicker + 0.0001, 1);
      flame.visible = halo.visible = lit > 0.01;
      flame.material.uniforms.time.value = s;
      flame.material.uniforms.power.value = lit;
      halo.position.y = top + 0.025;
      halo.material.opacity = 0.42 * lit * flicker;
      waxMaterial.emissiveIntensity = 0.9 * lit * flicker;
      light.position.set(Math.sin(s * 3.1) * 0.002, top + 0.045, Math.cos(s * 2.7) * 0.002);
      light.intensity = (n ? 0.35 : 0.95) * lit * flicker + spark;
    },
  };
}

function buildGlass(scene, position) {
  const bowl = [[0.004, 0.092], [0.018, 0.096], [0.033, 0.11], [0.041, 0.132], [0.042, 0.15], [0.038, 0.178], [0.033, 0.205]];
  const profile = new THREE.CatmullRomCurve3(bowl.map(([x, y]) => v3(x, y, 0))).getPoints(40).map((p) => [p.x, p.y]);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.16, envMap: scene.environment, envMapIntensity: 2.5, depthWrite: false, side: THREE.DoubleSide,
  });
  const body = mesh(scene, lathe([[0, 0.002], [0.034, 0.002], [0.035, 0.003], [0.012, 0.006], [0.004, 0.014], [0.003, 0.05], [0.004, 0.09], ...profile], 72), glass, position, false);
  body.renderOrder = 2;

  const surface = new THREE.Plane(v3(0, -1, 0), 0);
  const wine = new THREE.MeshPhysicalMaterial({ color: 0x4a0410, roughness: 0.05, emissive: 0x3a0208, side: THREE.DoubleSide, clippingPlanes: [surface] });
  const inside = profile.map(([x, y]) => [x * 0.95, y + 0.001]);
  mesh(scene, lathe([[0, inside[0][1]], ...inside], 56), wine, position, false);
  const topMaterial = wine.clone();
  topMaterial.clippingPlanes = null;
  const top = mesh(scene, new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), topMaterial, position, false);
  const stream = mesh(scene, new THREE.CylinderGeometry(0.0032, 0.0016, 1, 12).translate(0, 0.5, 0), topMaterial, position, false);

  return {
    set(fill, pouring, drunk) {
      const level = lerp(0.094, 0.143, fill * drunk);
      surface.constant = position.y + level;
      const upper = Math.max(1, inside.findIndex(([, y]) => y >= level));
      const [[x0, y0], [x1, y1]] = [inside[upper - 1], inside[upper]];
      const radius = lerp(x0, x1, clamp((level - y0) / (y1 - y0), 0, 1));
      top.visible = fill > 0.01;
      top.position.y = level;
      top.scale.set(radius, 1, radius);
      stream.visible = pouring;
      stream.position.y = level;
    },
  };
}

function buildCloche(scene, position) {
  const dome = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI / 2;
    dome.push([Math.cos(a) * 0.105 + 0.0001, Math.sin(a) * 0.092 + 0.008]);
  }
  const lid = new THREE.Group();
  scene.add(lid);
  const metal = silver.clone();
  metal.side = THREE.DoubleSide;
  metal.roughness = 0.13;
  mesh(lid, lathe([[0.108, 0.002], [0.112, 0.004], [0.111, 0.008], ...dome], 80), metal, v3(0, 0.014, 0));
  mesh(lid, lathe([[0, 0], [0.007, 0], [0.004, 0.008], [0.009, 0.015], [0.011, 0.021], [0.007, 0.028], [0, 0.03]], 32), metal, v3(0, 0.113, 0));

  const steam = mesh(scene, new THREE.PlaneGeometry(0.22, 0.34).translate(0, 0.17, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: { value: 0 }, power: { value: 0 }, seed: { value: position.x * 20 } },
    vertexShader: 'varying vec2 p; void main() { p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      varying vec2 p; uniform float time, power, seed;
      float hash(vec2 i) { return fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 x) {
        vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        vec2 q = vec2(p.x * 3.5 + seed, p.y * 3. - time * .45);
        q.x += noise(q * .8 + time * .1) * 1.6;
        float n = noise(q) * .6 + noise(q * 2.3) * .4;
        float edge = smoothstep(.5, .12, abs(p.x - .5)) * smoothstep(0., .15, p.y) * smoothstep(1., .3, p.y);
        gl_FragColor = vec4(1., .78, .58, smoothstep(.38, .9, n) * edge * power * .5);
        #include <colorspace_fragment>
      }`,
  }), v3(position.x, 0.02, position.z), false);
  steam.renderOrder = 3;

  return {
    set(lift, heat, seconds) {
      lid.position.set(position.x + lift * 0.12, position.y + lift * lift * 0.85, position.z - lift * 0.1);
      lid.rotation.z = -lift * 0.5;
      lid.visible = lift < 0.995;
      steam.visible = lift > 0.05 && heat > 0.01;
      steam.material.uniforms.power.value = smoothstep(lift, 0.05, 0.6) * heat;
      steam.material.uniforms.time.value = seconds;
    },
  };
}

function buildMatch(scene) {
  const match = new THREE.Group();
  scene.add(match);
  const stick = mesh(match, new THREE.CylinderGeometry(0.0012, 0.0012, 0.05, 8).translate(0, -0.025, 0), new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.9 }), undefined, false);
  stick.rotation.z = 0.9;
  const flame = mesh(match, new THREE.PlaneGeometry(1, 1).translate(0, 0.4, 0), flameMaterial(2), undefined, false);
  flame.frustumCulled = false;
  const halo = glow(match, 0.4, 0xff9040);

  // Returns how much light the match gives. The main candle's lamp emits it, because adding or
  // hiding a light would make three.js recompile every material mid-animation.
  match.strike = (seconds, waxHeight) => {
    match.visible = seconds > 0.4 && seconds < 3;
    if (!match.visible) return 0;
    const flare = Math.exp(-(((seconds - 0.55) / 0.12) ** 2));
    const burn = smoothstep(seconds, 0.4, 0.6) * (1 - smoothstep(seconds, 2, 2.8));
    const away = 1 - smoothstep(seconds, 0.6, 1.2) + smoothstep(seconds, 1.7, 3);
    match.position.set(0.008 + away * 0.12, 0.075 + waxHeight + 0.012 + away * 0.03, -0.09 + away * 0.05);
    flame.scale.set(0.02 + flare * 0.03, 0.036 * burn + flare * 0.03 + 0.0001, 1);
    flame.material.uniforms.time.value = seconds * 2;
    halo.material.opacity = burn * 0.35 + flare * 0.6;
    return burn * 0.25 + flare * 0.8;
  };
  return match;
}
