"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/components/lenis";

/*
  A floating chunk of Kuttanad: laterite underneath, backwater on top,
  a bund of coconut palms, a kettuvallam and a cheena vala.
  Drag to spin it. It keeps spinning on its own momentum and the palms,
  boat and water react to how fast it is turning.
*/

const C = {
  laterite: 0x8c4a2f,
  lateriteDark: 0x5e2f1e,
  earth: 0x4a3a26,
  grass: 0xdfe6ea, // snow on the bund
  water: 0x46687c, // cold water
  trunk: 0x6e5a44,
  frond: 0x3d6a2e,
  hull: 0x3b2618,
  thatch: 0xb98d4f,
  wood: 0x5b4330,
  net: 0xd8cfbd,
};

const R = 2.6; // island radius

function jitter(geo: THREE.BufferGeometry, amt: number, keep: (y: number) => boolean) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (keep(y)) continue;
    p.setXYZ(i, p.getX(i) + (Math.random() - 0.5) * amt, y + (Math.random() - 0.5) * amt, p.getZ(i) + (Math.random() - 0.5) * amt);
  }
  geo.computeVertexNormals();
  return geo;
}

function mat(color: number, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...extra });
}

function makeIsland() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(jitter(new THREE.CylinderGeometry(R, R * 0.82, 0.55, 40, 2), 0.06, (y) => y > 0.27), mat(C.laterite));
  top.position.y = -0.3;
  const cone = new THREE.ConeGeometry(R * 0.82, 2.2, 40, 6);
  cone.rotateX(Math.PI);
  const under = new THREE.Mesh(jitter(cone, 0.28, (y) => y > 1.05), mat(C.lateriteDark));
  under.position.y = -1.65;
  g.add(top, under);
  return g;
}

function makeWater() {
  const geo = new THREE.RingGeometry(0.01, R - 0.12, 64, 10);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat(C.water, { roughness: 0.25, metalness: 0.1 }));
  m.position.y = 0.05;
  const base = Float32Array.from(geo.attributes.position.array as Float32Array);
  return { mesh: m, base };
}

function arcBand(a0: number, a1: number, r0: number, r1: number, depth: number) {
  const s = new THREE.Shape();
  const n = 32;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const pt = [Math.cos(a) * r1, Math.sin(a) * r1] as const;
    i === 0 ? s.moveTo(...pt) : s.lineTo(...pt);
  }
  for (let i = n; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / n;
    const wob = r0 + Math.sin(i * 1.7) * 0.06;
    s.lineTo(Math.cos(a) * wob, Math.sin(a) * wob);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

type Swayer = { obj: THREE.Object3D; x: number; v: number; k: number; c: number; gain: number; axis: "x" | "z"; base: number };

function makePalm(height: number, lean: number, rng: () => number) {
  const palm = new THREE.Group();
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(lean * 0.25, height * 0.35, 0),
    new THREE.Vector3(lean * 0.7, height * 0.7, 0),
    new THREE.Vector3(lean, height, 0),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.045, 5), mat(C.trunk));
  palm.add(trunk);

  const crown = new THREE.Group();
  crown.position.copy(pts[3]);
  const frondMat = mat(C.frond, { side: THREE.DoubleSide });
  const count = 8;
  for (let i = 0; i < count; i++) {
    const len = 0.5 + rng() * 0.18;
    const geo = new THREE.PlaneGeometry(len, 0.2, 6, 1);
    geo.translate(len / 2, 0, 0);
    const p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j);
      const t = x / len;
      p.setY(j, p.getY(j) * (1 - t * 0.85)); // taper
      p.setZ(j, -t * t * 0.55); // droop
    }
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    const f = new THREE.Mesh(geo, frondMat);
    f.rotation.y = (i / count) * Math.PI * 2 + rng() * 0.3;
    f.rotation.z = 0.25 + rng() * 0.2;
    crown.add(f);
  }
  palm.add(crown);
  return { palm, crown };
}

function makeHouseboat() {
  const boat = new THREE.Group();
  // hull: a long side profile that curls up at both ends
  const L = 1.5;
  const s = new THREE.Shape();
  s.moveTo(-L / 2 - 0.2, 0.28);
  s.quadraticCurveTo(-L / 2 + 0.05, -0.02, -L / 2 + 0.3, -0.08);
  s.lineTo(L / 2 - 0.3, -0.08);
  s.quadraticCurveTo(L / 2 - 0.05, -0.02, L / 2 + 0.22, 0.32);
  s.quadraticCurveTo(L / 2 - 0.02, 0.1, L / 2 - 0.3, 0.06);
  s.lineTo(-L / 2 + 0.3, 0.06);
  s.quadraticCurveTo(-L / 2 + 0.02, 0.08, -L / 2 - 0.2, 0.28);
  const hullGeo = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.04, bevelSegments: 1 });
  hullGeo.translate(0, 0, -0.17);
  boat.add(new THREE.Mesh(hullGeo, mat(C.hull)));

  // arched thatch roof made of woven panels
  const roofGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.05, 12, 1, true, 0, Math.PI);
  roofGeo.rotateZ(Math.PI / 2); // axis along the hull, arch facing up
  const roof = new THREE.Mesh(roofGeo, mat(C.thatch, { side: THREE.DoubleSide }));
  roof.position.y = 0.08;
  roof.scale.y = 1.15;
  boat.add(roof);

  // ribs on the roof
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.008, 4, 12, Math.PI), mat(C.wood));
    rib.position.set(i * 0.24, 0.08, 0);
    rib.scale.y = 1.15;
    boat.add(rib);
  }
  return boat;
}

function makeCheenaVala() {
  const g = new THREE.Group();
  const wood = mat(C.wood);
  const pole = (len: number, r = 0.018) => new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 5), wood);

  // base frame on the bund
  const base = new THREE.Group();
  const a = pole(0.5, 0.03);
  a.position.y = 0.25;
  base.add(a);
  g.add(base);

  // the cantilever that tips the net into the water
  const arm = new THREE.Group();
  arm.position.y = 0.45;
  const boom = pole(2.2, 0.025);
  boom.rotation.z = Math.PI / 2;
  boom.position.x = 0.5;
  arm.add(boom);

  // four spars spreading out from the tip with the net hanging between
  const tip = new THREE.Vector3(1.55, 0, 0);
  const corners: THREE.Vector3[] = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const end = new THREE.Vector3(1.55 + Math.cos(ang) * 0.55, -0.55, Math.sin(ang) * 0.55);
    corners.push(end);
    const dir = end.clone().sub(tip);
    const sp = pole(dir.length(), 0.01);
    sp.position.copy(tip.clone().add(end).multiplyScalar(0.5));
    sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    arm.add(sp);
  }
  // net: a shallow mesh hanging below the corners
  const netPts: number[] = [];
  const sag = new THREE.Vector3(1.55, -0.85, 0);
  for (let i = 0; i < 4; i++) {
    const c0 = corners[i], c1 = corners[(i + 1) % 4];
    netPts.push(c0.x, c0.y, c0.z, c1.x, c1.y, c1.z);
    netPts.push(c0.x, c0.y, c0.z, sag.x, sag.y, sag.z);
    for (let t = 1; t < 4; t++) {
      const m = c0.clone().lerp(c1, t / 4);
      netPts.push(m.x, m.y, m.z, sag.x, sag.y, sag.z);
    }
  }
  const netGeo = new THREE.BufferGeometry();
  netGeo.setAttribute("position", new THREE.Float32BufferAttribute(netPts, 3));
  arm.add(new THREE.LineSegments(netGeo, new THREE.LineBasicMaterial({ color: C.net, transparent: true, opacity: 0.55 })));

  // counterweight stones
  const stones = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), mat(0x6b665c));
  stones.position.x = -0.55;
  arm.add(stones);

  g.add(arm);
  return { group: g, arm };
}

// Thangassery lighthouse, Kollam: red and white bands, lantern on top.
function makeLighthouse() {
  const g = new THREE.Group();
  const bands = 6, h = 1.5;
  for (let i = 0; i < bands; i++) {
    const r0 = 0.17 - (i / bands) * 0.06, r1 = 0.17 - ((i + 1) / bands) * 0.06;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h / bands, 14), mat(i % 2 ? 0xe8e1d2 : 0xa8382a));
    m.position.y = (i + 0.5) * (h / bands);
    g.add(m);
  }
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 14), mat(0x2b2b2b));
  deck.position.y = h + 0.015;
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc46b, emissiveIntensity: 1.6 }));
  lamp.position.y = h + 0.1;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 10), mat(0xf4f7f9));
  cap.position.y = h + 0.24;
  g.add(deck, lamp, cap);
  // the sweeping beam
  const beamGeo = new THREE.ConeGeometry(0.22, 2.6, 20, 1, true);
  beamGeo.translate(0, -1.6, 0);
  beamGeo.rotateZ(Math.PI / 2);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xffd79a, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  const beamPivot = new THREE.Group();
  beamPivot.position.y = h + 0.1;
  void beam;
  // (beam mesh dropped: the lamp glow reads better than a solid cone)
  const light = new THREE.PointLight(0xffc46b, 1.2, 3);
  light.position.y = h + 0.1;
  g.add(light);
  return { group: g, beamPivot, lamp };
}

// A small tharavad: cream walls, steep terracotta hip roof, deep eaves.
function makeHouse() {
  const g = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.46), mat(0xe6dcc4));
  walls.position.y = 0.15;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.56), mat(0x8c4a2f));
  plinth.position.y = 0.03;
  const roofGeo = new THREE.ConeGeometry(0.62, 0.42, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  roofGeo.scale(1.15, 1, 0.85);
  const roof = new THREE.Mesh(roofGeo, mat(0x9c4a2c));
  roof.position.y = 0.3 + 0.21;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.01), mat(0x4a3020));
  door.position.set(0, 0.12, 0.235);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.01), new THREE.MeshStandardMaterial({ color: 0xffd28a, emissive: 0xffb04a, emissiveIntensity: 0.8 }));
  win.position.set(0.19, 0.17, 0.235);
  const win2 = win.clone(); win2.position.x = -0.19;
  const snowGeo = new THREE.ConeGeometry(0.4, 0.2, 4, 1);
  snowGeo.rotateY(Math.PI / 4);
  snowGeo.scale(1.15, 1, 0.85);
  const snowCap = new THREE.Mesh(snowGeo, mat(0xf4f7f9));
  snowCap.position.y = roof.position.y + 0.12;
  g.add(walls, plinth, roof, snowCap, door, win, win2);
  return g;
}

export type Landmark = { id: string; label: string; note: string; target: string };
export const LANDMARKS: Landmark[] = [
  { id: "about", label: "About", note: "the house", target: "#about" },
  { id: "work", label: "Work", note: "7 projects aboard", target: "#work" },
  { id: "experience", label: "Experience", note: "the nets I've cast", target: "#experience" },
  { id: "contact", label: "Contact", note: "send a signal", target: "#contact" },
];

export default function Backwater() {
  const wrap = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const host = wrap.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seed = 7;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const realRandom = Math.random;
    Math.random = rng;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const sky = new THREE.Color();
    scene.background = sky;
    scene.fog = new THREE.Fog(sky, 14, 28);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

    const hemi = new THREE.HemisphereLight(0xf4f1ea, 0x55606c, 0.9);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1e0, 2.2);
    sun.position.set(-4, 6, 3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0008;
    sun.shadow.camera.left = sun.shadow.camera.bottom = -4;
    sun.shadow.camera.right = sun.shadow.camera.top = 4;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x9fc2c0, 0.6);
    rim.position.set(4, 2, -5);
    scene.add(rim);

    const tilt = new THREE.Group();
    const diorama = new THREE.Group();
    diorama.scale.setScalar(1.3);
    tilt.add(diorama);
    scene.add(tilt);
    diorama.add(makeIsland());
    const water = makeWater();
    water.mesh.receiveShadow = true;
    diorama.add(water.mesh);

    const at = (a: number, r: number, y = 0) => new THREE.Vector3(Math.cos(a) * r, y, -Math.sin(a) * r);
    const bundA0 = Math.PI * 0.55, bundA1 = Math.PI * 1.45;
    const bund = new THREE.Mesh(arcBand(bundA0, bundA1, R - 0.95, R, 0.18), mat(C.earth));
    bund.position.y = -0.04;
    const grass = new THREE.Mesh(arcBand(bundA0 + 0.03, bundA1 - 0.03, R - 0.9, R - 0.05, 0.04), mat(C.grass));
    grass.position.y = 0.125; // sits just above the bund so the faces never fight
    bund.receiveShadow = grass.receiveShadow = true;
    diorama.add(bund, grass);
    const groundY = 0.165;

    // ---------- landmarks: each one is a link ----------
    const marks: { id: string; obj: THREE.Object3D; anchor: THREE.Object3D; lift: number; liftV: number; baseY: number }[] = [];
    const addMark = (id: string, obj: THREE.Object3D, anchorY: number) => {
      obj.traverse((o) => { (o as THREE.Mesh).castShadow = true; o.userData.mark = id; });
      const anchor = new THREE.Object3D();
      anchor.position.y = anchorY;
      obj.add(anchor);
      diorama.add(obj);
      marks.push({ id, obj, anchor, lift: 0, liftV: 0, baseY: obj.position.y });
    };

    const houseA = Math.PI * 0.78;
    const house = makeHouse();
    house.position.copy(at(houseA, R - 0.45, groundY));
    house.rotation.y = houseA - Math.PI / 2;
    addMark("about", house, 0.85);

    const lhA = Math.PI * 1.3;
    const lh = makeLighthouse();
    lh.group.position.copy(at(lhA, R - 0.4, groundY));
    addMark("contact", lh.group, 1.95);

    const netA = Math.PI * 1.04;
    const vala = makeCheenaVala();
    vala.group.position.copy(at(netA, R - 0.3, groundY - 0.05));
    vala.group.rotation.y = netA + Math.PI; // arm reaches in over the water, toward the centre
    addMark("experience", vala.group, 1.2);

    const boatA = Math.PI * 0.12;
    const boat = makeHouseboat();
    boat.position.copy(at(boatA, 1.25, 0.04));
    boat.rotation.y = boatA + Math.PI / 2; // moored along the far bank
    addMark("work", boat, 0.75);

    // palms fill the bund, keeping clear of the landmarks
    const swayers: Swayer[] = [];
    const busy = [houseA, lhA, netA];
    for (let i = 0; i < 16; i++) {
      const a = bundA0 + 0.1 + (bundA1 - bundA0 - 0.2) * (i / 15) + (rng() - 0.5) * 0.05;
      if (busy.some((b) => Math.abs(b - a) < 0.17)) continue;
      const rad = R - 0.3 - rng() * 0.45;
      const { palm, crown } = makePalm(0.85 + rng() * 0.5, 0.12 + rng() * 0.2, rng);
      palm.position.copy(at(a, rad, groundY - 0.03));
      palm.rotation.y = a + Math.PI;
      palm.traverse((o) => ((o as THREE.Mesh).castShadow = true));
      diorama.add(palm);
      swayers.push({ obj: crown, x: 0, v: 0, k: 9 + rng() * 6, c: 1.6, gain: 0.5, axis: "x", base: 0 });
    }
    Math.random = realRandom;

    // ---------- snow ----------
    const FLAKES = 2200, BX = 8, BY0 = -4, BY1 = 7;
    const flakeGeo = new THREE.BufferGeometry();
    const fp = new Float32Array(FLAKES * 3), fs = new Float32Array(FLAKES);
    for (let i = 0; i < FLAKES; i++) {
      fp[i * 3] = (realRandom() - 0.5) * BX * 2; fp[i * 3 + 1] = BY0 + realRandom() * (BY1 - BY0); fp[i * 3 + 2] = (realRandom() - 0.5) * BX * 2;
      fs[i] = 0.35 + realRandom() * 0.65;
    }
    flakeGeo.setAttribute("position", new THREE.BufferAttribute(fp, 3));
    const sprite = (() => {
      const c = document.createElement("canvas"); c.width = c.height = 32;
      const g = c.getContext("2d")!;
      const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      return new THREE.CanvasTexture(c);
    })();
    const flakeMat = new THREE.PointsMaterial({ size: 0.07, map: sprite, transparent: true, depthWrite: false, color: 0xffffff });
    const snow = new THREE.Points(flakeGeo, flakeMat);
    scene.add(snow);

    // ---------- light and dark ----------
    const lamps: THREE.MeshStandardMaterial[] = [];
    diorama.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial; if (m?.emissive && m.emissiveIntensity > 0) lamps.push(m); });
    const applyTheme = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      sky.set(dark ? 0x0b0f15 : 0xdde5ec);
      (scene.fog as THREE.Fog).color.copy(sky);
      hemi.intensity = dark ? 0.45 : 1.0;
      hemi.groundColor.set(dark ? 0x0b0f15 : 0x8a96a3);
      sun.color.set(dark ? 0x9db4e0 : 0xfff1e0);
      sun.intensity = dark ? 0.9 : 2.3;
      rim.intensity = dark ? 0.5 : 0.4;
      renderer.toneMappingExposure = dark ? 1.15 : 1.0;
      lamps.forEach((m) => (m.emissiveIntensity = dark ? 2.4 : 0.6));
      flakeMat.color.set(dark ? 0xffffff : 0xa9b7c6);
      flakeMat.opacity = dark ? 0.9 : 1;
    };
    applyTheme();
    const themeObs = new MutationObserver(applyTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // ---------- interaction ----------
    let spin = reduced ? 0 : 0.08;
    const idle = spin;
    let flying: gsap.core.Tween | null = null;
    let hovered: string | null = null;
    let dragging = false, moved = 0, lastX = 0, lastT = 0, tiltX = 0, tiltV = 0;
    const samples: { v: number; t: number }[] = [];
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const el = renderer.domElement;

    const pickMark = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      for (const h of ray.intersectObject(diorama, true)) if (h.object.userData.mark) return h.object.userData.mark as string;
      return null;
    };

    // Turn the island so the landmark faces you, then sail down to its section.
    const go = (id: string) => {
      const m = marks.find((x) => x.id === id)!;
      const lm = LANDMARKS.find((x) => x.id === id)!;
      const az = Math.atan2(m.obj.position.x, m.obj.position.z);
      let target = -az;
      const cur = diorama.rotation.y;
      target += Math.round((cur - target) / (Math.PI * 2)) * Math.PI * 2;
      flying?.kill();
      spin = 0;
      m.liftV += 3;
      flying = gsap.to(diorama.rotation, {
        y: target, duration: reduced ? 0 : 0.9, ease: "power3.inOut",
        onComplete: () => {
          flying = null;
          spin = idle;
          const lenis = getLenis();
          if (lenis) lenis.scrollTo(lm.target, { duration: 1.6, offset: -20 });
          else document.querySelector(lm.target)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        },
      });
    };
    labels.current.forEach((b, i) => b && (b.onclick = () => go(LANDMARKS[i].id)));
    labels.current.forEach((b, i) => {
      if (!b) return;
      b.onmouseenter = b.onfocus = () => (hovered = LANDMARKS[i].id);
      b.onmouseleave = b.onblur = () => (hovered = null);
    });

    const down = (e: PointerEvent) => {
      dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now(); samples.length = 0;
      flying?.kill(); flying = null;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) {
        const id = pickMark(e.clientX, e.clientY);
        hovered = id;
        el.style.cursor = id ? "pointer" : "grab";
        return;
      }
      const now = performance.now(), dt = Math.max(1, now - lastT) / 1000;
      const dx = e.clientX - lastX;
      moved += Math.abs(dx) + Math.abs(e.movementY);
      const dAng = (dx / host.clientWidth) * Math.PI * 1.4;
      diorama.rotation.y += dAng;
      samples.push({ v: dAng / dt, t: now });
      while (samples.length && now - samples[0].t > 90) samples.shift();
      tiltX = THREE.MathUtils.clamp(tiltX + (e.movementY / host.clientHeight) * 0.8, -0.2, 0.3);
      lastX = e.clientX; lastT = now;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (moved < 6) {
        const id = pickMark(e.clientX, e.clientY);
        if (id) return go(id);
      }
      spin = THREE.MathUtils.clamp(samples.length ? samples.reduce((s, x) => s + x.v, 0) / samples.length : idle, -8, 8);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    gsap.registerPlugin(ScrollTrigger);
    const camState = { y: 4.6, z: 13.5, drop: 0 };
    const st = gsap.to(camState, { y: 7.5, z: 15, drop: -1.2, ease: "none", scrollTrigger: { trigger: host, start: "top top", end: "bottom top", scrub: true } });

    let narrow = false;
    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      narrow = w / h < 0.9;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = narrow ? 58 : 34;
      tilt.position.x = THREE.MathUtils.clamp((w / h - 1.05) * 3.2, 0, 2.1);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);

    const clock = new THREE.Clock();
    const pos = water.mesh.geometry.attributes.position;
    const v = new THREE.Vector3(), camDir = new THREE.Vector3();
    let raf = 0, frame = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 1 / 20);
      if (!visible) return;
      const t = clock.elapsedTime;
      frame++;

      if (!dragging && !flying) {
        spin = idle + (spin - idle) * Math.exp(-1.4 * dt);
        diorama.rotation.y += spin * dt;
        tiltX += -tiltX * (1 - Math.exp(-2 * dt));
      }
      tiltV += (tiltX - tilt.rotation.x) * 40 * dt;
      tiltV *= Math.exp(-7 * dt);
      tilt.rotation.x += tiltV * dt;

      const drive = THREE.MathUtils.clamp(spin - idle, -6, 6);
      for (const s of swayers) {
        const a = s.k * (-drive * s.gain * 0.1 - s.x) - s.c * s.v;
        s.v += a * dt; s.x += s.v * dt;
        s.obj.rotation.x = s.x + (reduced ? 0 : Math.sin(t * 1.3 + s.k) * 0.02);
      }

      // hovered landmark rises on a spring and settles back with a little overshoot
      for (const m of marks) {
        const target = hovered === m.id ? 0.12 : 0;
        m.liftV += ((target - m.lift) * 90 - m.liftV * 9) * dt;
        m.lift += m.liftV * dt;
        m.obj.position.y = m.baseY + m.lift;
      }
      boat.position.y = marks[3].baseY + marks[3].lift + Math.sin(t * 0.9) * 0.012;
      boat.rotation.z = Math.sin(t * 1.1) * 0.02 + drive * 0.01;
      vala.arm.rotation.z = (reduced ? 0.1 : 0.05 + Math.sin(t * 0.35) * 0.16) + (hovered === "experience" ? 0.25 : 0);
      lh.beamPivot.rotation.y = reduced ? 0.6 : t * (hovered === "contact" ? 3 : 0.8);

      if (!reduced && frame % 2 === 0) {
        for (let i = 0; i < pos.count; i++) {
          const x = water.base[i * 3], z = water.base[i * 3 + 2];
          pos.setY(i, Math.sin(Math.hypot(x, z) * 5 - t * 1.6) * 0.01 + Math.sin(x * 3 + t) * 0.006);
        }
        pos.needsUpdate = true;
      }

      // snow drifts down; a fast spin stirs it into a swirl around the island
      if (!reduced) {
        const swirl = THREE.MathUtils.clamp(spin, -6, 6) * 0.35;
        for (let i = 0; i < FLAKES; i++) {
          const ix = i * 3;
          let x = fp[ix], y = fp[ix + 1], z = fp[ix + 2];
          y -= (0.35 + fs[i] * 0.45) * dt;
          x += (Math.sin(t * 0.7 + i) * 0.12 + 0.08 - z * swirl * 0.12) * dt;
          z += (Math.cos(t * 0.5 + i * 1.3) * 0.12 + x * swirl * 0.12) * dt;
          if (y < BY0) { y = BY1; x = (Math.random() - 0.5) * BX * 2; z = (Math.random() - 0.5) * BX * 2; }
          if (x > BX) x -= BX * 2; else if (x < -BX) x += BX * 2;
          if (z > BX) z -= BX * 2; else if (z < -BX) z += BX * 2;
          fp[ix] = x; fp[ix + 1] = y; fp[ix + 2] = z;
        }
        flakeGeo.attributes.position.needsUpdate = true;
      }
      snow.position.x = tilt.position.x;

      camera.position.set(0, camState.y, camState.z);
      camera.lookAt(0, (narrow ? -1.7 : -0.3) + camState.drop * 0.4, 0);
      tilt.position.y = camState.drop;
      scene.updateMatrixWorld();

      // labels follow their landmarks, fading when they swing round the back
      const W = host.clientWidth, H = host.clientHeight;
      camera.getWorldDirection(camDir);
      marks.forEach((m) => {
        const b = labels.current[LANDMARKS.findIndex((l) => l.id === m.id)];
        if (!b) return;
        m.anchor.getWorldPosition(v);
        const facing = new THREE.Vector3().copy(m.obj.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), diorama.rotation.y).z / R;
        v.project(camera);
        const o = THREE.MathUtils.clamp((facing + 0.35) * 2, 0.15, 1);
        b.style.transform = `translate(${(v.x * 0.5 + 0.5) * W}px, ${(-v.y * 0.5 + 0.5) * H}px) translate(-50%, -100%)`;
        b.style.opacity = String(o);
        b.style.zIndex = String(Math.round(o * 10));
        b.dataset.active = String(hovered === m.id);
      });
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); themeObs.disconnect(); sprite.dispose();
      st.scrollTrigger?.kill(); st.kill(); flying?.kill();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mm = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mm) ? mm : mm ? [mm] : []).forEach((x) => x.dispose());
      });
      renderer.dispose();
      el.remove();
    };
  }, []);

  return (
    <div ref={wrap} className="island" style={{ position: "absolute", inset: 0 }}>
      <nav className="island-labels" aria-label="Island navigation">
        {LANDMARKS.map((l, i) => (
          <button key={l.id} ref={(b) => { labels.current[i] = b; }} className="pin">
            <span>{l.label}</span><span className="mono">{l.note}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
