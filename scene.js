// 3D liquid-glass prism for the hero. Real refraction (transmission) over a moving red/orange/blue light field.
import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

export async function startScene(canvas, { reduced = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) { document.title += " [gl:" + e.message.slice(0,60) + "]"; return false; }
  if (!renderer.getContext()) return false;

  const small = innerWidth < 900;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  // Light field behind the glass: soft glowing orbs in brand colours (refracted through the prism)
  const orbs = new THREE.Group();
  const orbDefs = [
    { c: 0xff3b30, r: 1.25, p: [-1.1, 0.8, -2.6] },
    { c: 0xff7a1a, r: 1.0, p: [1.2, -0.2, -2.9] },
    { c: 0x2f7bff, r: 1.35, p: [0.3, -1.3, -2.4] },
  ];
  const glowTex = makeGlowTexture();
  orbDefs.forEach(d => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(d.r, 48, 48), new THREE.MeshBasicMaterial({ color: d.c }));
    m.position.set(...d.p); m.userData.base = d.p.slice();
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: d.c, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(d.r * 5.2); m.add(halo);
    orbs.add(m);
  });
  scene.add(orbs);

  // Rounded triangular prism
  const shape = new THREE.Shape();
  const R = 1.25, corner = 0.32;
  const pts = [0, 1, 2].map(i => { const a = Math.PI / 2 + i * (Math.PI * 2 / 3); return new THREE.Vector2(Math.cos(a) * R, Math.sin(a) * R); });
  pts.forEach((p, i) => {
    const prev = pts[(i + 2) % 3], next = pts[(i + 1) % 3];
    const a = p.clone().lerp(prev, corner), b = p.clone().lerp(next, corner);
    i === 0 ? shape.moveTo(a.x, a.y) : shape.lineTo(a.x, a.y);
    shape.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.32, bevelSize: 0.26, bevelSegments: 14, curveSegments: 40 });
  geo.center(); geo.computeVertexNormals();

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, thickness: 1.6, ior: 1.45,
    dispersion: 3, iridescence: 0.35, iridescenceIOR: 1.3, clearcoat: 1, clearcoatRoughness: 0.05,
    attenuationColor: new THREE.Color(0xfff2ee), attenuationDistance: 6, envMapIntensity: 1.25, specularIntensity: 1,
  });
  const prism = new THREE.Mesh(geo, glass);
  prism.rotation.set(0.35, -0.5, 0.1);
  scene.add(prism);

  // Rim light from the top-left (one light direction site-wide)
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 5, 4); scene.add(key);
  const fill = new THREE.PointLight(0x8fd3ff, 6, 12); fill.position.set(3, -2, 3); scene.add(fill);

  // Drifting sparks in depth
  const N = small ? 70 : 160;
  const sp = new Float32Array(N * 3), sv = new Float32Array(N);
  for (let i = 0; i < N; i++) { sp[i * 3] = (Math.random() - 0.5) * 9; sp[i * 3 + 1] = (Math.random() - 0.5) * 7; sp[i * 3 + 2] = (Math.random() - 0.5) * 6; sv[i] = 0.1 + Math.random() * 0.35; }
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const sparks = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.06, map: glowTex, color: 0xffc8a0, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(sparks);

  // Size
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 11 : 9;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();

  // Pointer tilt
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener("pointermove", e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const clock = new THREE.Clock();
  // Intro: grow from a dot with a little overshoot
  prism.scale.setScalar(0.001);
  const introStart = performance.now() + (sessionStorage.getItem("uj-intro") ? 1500 : 300);

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    const it = Math.min(1, Math.max(0, (performance.now() - introStart) / 1300));
    prism.scale.setScalar(Math.max(0.001, easeOutBack(it)));
    tx += (px - tx) * 0.05; ty += (py - ty) * 0.05;
    const speed = reduced ? 0 : 1;
    prism.rotation.y = -0.5 + t * 0.18 * speed + tx * 0.9;
    prism.rotation.x = 0.35 + Math.sin(t * 0.4) * 0.12 * speed + ty * 0.6;
    prism.position.y = Math.sin(t * 0.8) * 0.12 * speed;
    orbs.children.forEach((o, i) => {
      const b = o.userData.base;
      o.position.set(b[0] + Math.sin(t * 0.35 + i * 2) * 0.9 * speed, b[1] + Math.cos(t * 0.28 + i) * 0.6 * speed, b[2]);
    });
    const pos = sGeo.attributes.position;
    for (let i = 0; i < N; i++) { let y = pos.getY(i) + sv[i] * 0.01 * speed; if (y > 3.5) y = -3.5; pos.setY(i, y); }
    pos.needsUpdate = true;
    sparks.rotation.y = tx * 0.3;
    renderer.render(scene, camera);
  });
  return true;
}

function easeOutBack(x) { const c1 = 1.4, c3 = c1 + 1; return x <= 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }

function makeGlowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.25, "rgba(255,255,255,.55)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
