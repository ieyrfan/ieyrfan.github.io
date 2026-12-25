/* The main projects as things you can look at, modelled in code. islands.js stands them in the sea.
   Each tells its project's story as p goes from 0 to 1. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const ink = "#0b1a2e";
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (p, a, b) => clamp((p - a) / (b - a));
export const ease = t => t * t * (3 - 2 * t);
export const back = t => 1 + 2.3 * (t - 1) ** 3 + 1.3 * (t - 1) ** 2;
export const mesh = (geometry, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
export const paint = (color, roughness = .55, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...more });
export const gloss = (color, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, ...more });
export const lathe = (points, segments = 64) => {
  if (points[0][1] > points[points.length - 1][1]) points = [...points].reverse(); // bottom to top, or the faces point inwards
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "catmullrom", .12);
  return new THREE.LatheGeometry(curve.getPoints(points.length * 6).map(v => new THREE.Vector2(Math.max(0, v.x), v.y)), segments);
};
export function print(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
  const redraw = () => { draw(canvas.getContext("2d")); texture.needsUpdate = true; };
  redraw();
  document.fonts?.load("800 40px Archivo").then(redraw, () => {});
  return texture;
}

/* ---------- FunCloud: the bugs that go for the shop (the shop itself is in islands.js) ---------- */
export function bugs(count) {
  const body = paint("#15181f", .35), eye = gloss("#d93a1f"), wing = new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: .62, roughness: .15, side: THREE.DoubleSide, iridescence: .8, depthWrite: false });
  const wingShape = new THREE.CircleGeometry(.13, 20); wingShape.scale(.55, 1, 1); wingShape.translate(0, .13, 0);
  return Array.from({ length: count }, (_, i) => {
    const fly = new THREE.Group();
    const abdomen = mesh(new THREE.SphereGeometry(.09, 20, 14), body); abdomen.scale.set(.85, .8, 1.35);
    const head = mesh(new THREE.SphereGeometry(.058, 16, 12), body, 0, .012, .135);
    fly.add(abdomen, head, mesh(new THREE.SphereGeometry(.034, 12, 10), eye, .04, .03, .16), mesh(new THREE.SphereGeometry(.034, 12, 10), eye, -.04, .03, .16));
    fly.wings = [1, -1].map(side => { const w = new THREE.Mesh(wingShape, wing); w.position.set(.03 * side, .06, .02); w.side_ = side; fly.add(w); return w; });
    fly.scale.setScalar(1.15);
    fly.seed = i * 1.7;
    fly.flap = amount => fly.wings.forEach(w => { w.rotation.set(-1.15, 0, 0); w.rotateZ(-w.side_ * (.5 + amount)); });
    return fly;
  });
}

/* ---------- DataSentinel: a form that covers itself ---------- */
export function form() {
  const group = new THREE.Group(), sheet = new THREE.Group();
  const rows = [["Name", "Nama Contoh"], ["IC", "000000-00-0000"], ["Phone", "012-000 0000"], ["Address", "Jalan Contoh, Klang"]];
  const face = print(1000, 1300, c => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 1000, 1300);
    c.fillStyle = ink; c.textAlign = "left"; c.font = "800 92px Archivo, sans-serif"; c.fillText("Application", 90, 180);
    c.fillRect(90, 240, 820, 8);
    rows.forEach(([key, value], i) => { const y = 400 + i * 190; c.fillStyle = "#5b6b80"; c.font = "500 44px Archivo, sans-serif"; c.fillText(key, 90, y - 72); c.fillStyle = ink; c.font = "700 74px Archivo, sans-serif"; c.fillText(value, 90, y + 14); });
    c.fillStyle = "#dfe6ee"; [1120, 1170].forEach((y, i) => c.fillRect(90, y, i ? 520 : 820, 16));
  });
  const bend = geometry => { const a = geometry.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setZ(i, a.getZ(i) + (y < -.7 ? ((-.7 - y) ** 2) * .55 : 0) + (y > .9 ? ((y - .9) ** 2) * -.3 : 0)); } geometry.computeVertexNormals(); return geometry; };
  const page = mesh(bend(new THREE.PlaneGeometry(2, 2.6, 2, 40)), paint("#ffffff", .75, { map: face, side: THREE.DoubleSide }));
  const under = mesh(bend(new THREE.PlaneGeometry(2, 2.6, 2, 40)), paint("#d9e6e0", .8, { side: THREE.DoubleSide }), .1, -.07, -.07); under.rotation.z = -.05;
  sheet.add(page, under);
  const bars = [[1.3, .144], [1.16, -.236], [1.62, -.616]].map(([w, y], i) => {
    const bar = mesh(new RoundedBoxGeometry(w, .205, .09, 5, .035), gloss("#0a0d12", { roughness: .2 }));
    bar.home = [-.86 + w / 2, y - .004, .05]; sheet.add(bar); return bar;
  });
  const stamp = mesh(new THREE.TorusGeometry(.2, .045, 14, 40), gloss("#ff5a36"), .62, -.98, .1);
  const tick = new THREE.Group(); tick.add(mesh(new RoundedBoxGeometry(.055, .13, .05, 3, .02), gloss("#ff5a36"), -.055, -.02, 0), mesh(new RoundedBoxGeometry(.055, .24, .05, 3, .02), gloss("#ff5a36"), .045, .025, 0));
  tick.children[0].rotation.z = .75; tick.children[1].rotation.z = -.62; tick.position.copy(stamp.position);
  sheet.add(stamp, tick); group.add(sheet);
  group.update = (p, t) => {
    bars.forEach((bar, i) => {
      const k = span(p, .12 + i * .17, .32 + i * .17), fall = k < .75 ? 1 - ease(k / .75) : Math.sin((k - .75) * 4 * Math.PI) * -.03;
      bar.visible = k > .001;
      bar.position.set(bar.home[0] + fall * 1.5, bar.home[1], bar.home[2] + Math.max(0, fall) * .5);
    });
    const done = back(span(p, .72, .88));
    [stamp, tick].forEach(m => { m.visible = p > .72; m.scale.setScalar(Math.max(.001, done)); m.position.z = .1 + (1 - done) * .6; });
    sheet.rotation.set(-.1, 0, 0);
  };
  group.floor = -1.5;
  return group;
}

/* ---------- Posture audit: a container yard with 55 boxes, 43 cleared ---------- */
export function findings() {
  const group = new THREE.Group();
  const count = 55, open = new Set([15, 19, 24, 27, 31, 34, 38, 41, 45, 48, 51, 54]);
  const quay = mesh(new RoundedBoxGeometry(3.3, .16, 1.9, 4, .05), paint("#cfd3d6", .9), 0, .02, 0);
  const box = new RoundedBoxGeometry(.245, .17, .235, 3, .018), ribs = new THREE.BoxGeometry(.012, .13, .243);
  const coat = () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .5 });
  const boxes = new THREE.InstancedMesh(box, coat(), count), rib = new THREE.InstancedMesh(ribs, coat(), count * 4);
  boxes.castShadow = boxes.receiveShadow = true;
  const urgent = new THREE.Color("#e02d12"), pending = new THREE.Color("#ff8a66"), fixed = new THREE.Color("#fbfaf6"), mixed = new THREE.Color();
  let order = 0;
  // Row by row, turning at each end, so the crane never has to jump back.
  const cells = Array.from({ length: count }, (_, i) => { const row = Math.floor(i / 11), col = row % 2 ? 10 - i % 11 : i % 11; return { x: (col - 5) * .278, z: (row - 2) * .315, urgent: i < 12, turn: open.has(i) ? -1 : order++ }; });
  const done = cells.filter(cell => cell.turn >= 0);

  const steel = paint("#ff5a2e", .45), dark = paint(ink, .5), crane = new THREE.Group(), trolley = new THREE.Group();
  [-1, 1].forEach(side => {
    crane.add(mesh(new RoundedBoxGeometry(.07, 1.05, .07, 2, .015), steel, -.17, .62, side * .88), mesh(new RoundedBoxGeometry(.07, 1.05, .07, 2, .015), steel, .17, .62, side * .88));
    crane.add(mesh(new RoundedBoxGeometry(.5, .07, .1, 2, .015), dark, 0, .13, side * .88), mesh(new RoundedBoxGeometry(.4, .06, .06, 2, .015), steel, 0, .72, side * .88));
  });
  crane.add(mesh(new RoundedBoxGeometry(.09, .1, 2.5, 2, .02), steel, -.12, 1.16, .12), mesh(new RoundedBoxGeometry(.09, .1, 2.5, 2, .02), steel, .12, 1.16, .12));
  const cable = mesh(new THREE.CylinderGeometry(.008, .008, 1, 6), dark), grab = mesh(new RoundedBoxGeometry(.24, .03, .2, 2, .01), dark);
  trolley.add(mesh(new RoundedBoxGeometry(.36, .1, .2, 2, .02), dark, 0, 1.24, 0), cable, grab); crane.add(trolley);
  group.add(quay, boxes, rib, crane);

  const m = new THREE.Matrix4();
  group.update = p => {
    const at = span(p, .06, .9) * done.length, now = Math.min(done.length - 1, Math.floor(at)), part = at - Math.floor(at);
    const here = done[now], next = done[Math.min(done.length - 1, now + 1)], go = at >= done.length ? 0 : ease(span(part, .55, 1));
    cells.forEach((cell, i) => {
      const k = cell.turn < 0 ? 0 : clamp((at - cell.turn) * 1.8), y = .19 + Math.sin(k * Math.PI) * .16;
      boxes.setMatrixAt(i, m.makeTranslation(cell.x, y, cell.z));
      mixed.copy(cell.urgent ? urgent : pending).lerp(fixed, ease(k)); boxes.setColorAt(i, mixed);
      mixed.multiplyScalar(.86);
      for (let j = 0; j < 4; j++) { rib.setMatrixAt(i * 4 + j, m.makeTranslation(cell.x + (j - 1.5) * .055, y, cell.z)); rib.setColorAt(i * 4 + j, mixed); }
    });
    [boxes, rib].forEach(set => { set.instanceMatrix.needsUpdate = true; set.instanceColor.needsUpdate = true; });
    crane.position.x = here.x + (next.x - here.x) * go; trolley.position.z = here.z + (next.z - here.z) * go;
    const low = at > 0 && at < done.length ? .3 + (1 - Math.sin(clamp(part / .55) * Math.PI)) * .22 : .62;
    grab.position.y = low; cable.position.y = (low + 1.2) / 2; cable.scale.y = 1.2 - low;
  };
  return group;
}

/* ---------- Omniverse: two lighthouses, one goes dark ---------- */
export function lighthouses() {
  const group = new THREE.Group();
  const white = paint("#f7f4ec", .5), red = paint("#ff4a2b", .45), dark = paint("#141c2b", .5), rock = paint("#59677c", .95, { flatShading: true });
  const beamMaterial = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, side: THREE.DoubleSide, uniforms: { power: { value: 1 } },
    vertexShader: "varying float along;varying vec3 n,e;void main(){along=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}",
    fragmentShader: "uniform float power;varying float along;varying vec3 n,e;void main(){float edge=pow(abs(dot(n,e)),1.6);float a=pow(along,1.25)*edge*power;gl_FragColor=vec4(vec3(1.,.86,.5)*a*.9,0.);}" });
  const build = (x, z, scale) => {
    const house = new THREE.Group(); house.position.set(x, 0, z); house.scale.setScalar(scale);
    const r = (y) => .235 - y * .085;
    const stone = new THREE.IcosahedronGeometry(.46, 1), a = stone.attributes.position;
    for (let i = 0; i < a.count; i++) { const n = 1 + .13 * Math.sin(a.getX(i) * 13 + x * 5) * Math.cos(a.getZ(i) * 11); a.setXYZ(i, a.getX(i) * n, a.getY(i) * .42 * n, a.getZ(i) * n); }
    stone.computeVertexNormals(); house.add(mesh(stone, rock, 0, .03, 0));
    for (let i = 0; i < 5; i++) { const y0 = i * .24, y1 = y0 + .24; house.add(mesh(new THREE.CylinderGeometry(r(y1), r(y0), .24, 40), i % 2 ? red : white, 0, .18 + y0 + .12, 0)); }
    house.add(mesh(new THREE.CylinderGeometry(.2, .17, .05, 40), dark, 0, 1.405, 0), mesh(new THREE.TorusGeometry(.19, .009, 8, 40).rotateX(Math.PI / 2), dark, 0, 1.5, 0));
    for (let i = 0; i < 10; i++) { const q = i / 10 * Math.PI * 2; house.add(mesh(new THREE.CylinderGeometry(.006, .006, .09, 6), dark, Math.cos(q) * .19, 1.46, Math.sin(q) * .19)); }
    const bulb = new THREE.MeshStandardMaterial({ color: "#fff3cf", emissive: "#ffcf5a", emissiveIntensity: 3 });
    const lamp = mesh(new THREE.CylinderGeometry(.095, .095, .19, 28), bulb, 0, 1.52, 0); lamp.castShadow = false;
    house.add(lamp, mesh(lathe([[0, .2], [.05, .16], [.13, .07], [.16, 0], [.15, -.02], [0, -.02]], 40), red, 0, 1.63, 0), mesh(new THREE.SphereGeometry(.025, 12, 10), dark, 0, 1.85, 0));
    const door = mesh(new RoundedBoxGeometry(.09, .16, .03, 3, .012), dark, 0, .27, .232); house.add(door);
    const beams = new THREE.Group(); beams.position.y = 1.52;
    [0, Math.PI].forEach(turn => { const cone = new THREE.Mesh(new THREE.CylinderGeometry(.05, .4, 2.3, 40, 1, true), beamMaterial()); cone.rotation.z = Math.PI / 2; cone.position.x = -1.15; const arm = new THREE.Group(); arm.rotation.y = turn; arm.add(cone); beams.add(arm); cone.renderOrder = 5; });
    beams.children.forEach(arm => { arm.children[0].rotation.z = -Math.PI / 2; });
    house.add(beams); group.add(house);
    return power => { bulb.emissiveIntensity = power * 3; bulb.color.set(power > .3 ? "#fff3cf" : "#3b4658"); beams.children.forEach(arm => { arm.children[0].material.uniforms.power.value = power; }); beams.visible = power > .01; return beams; };
  };
  const first = build(-1.15, -.35, 1.15), second = build(1.2, .15, .95);

  const hull = new THREE.Shape(); hull.moveTo(-.13, .05); hull.quadraticCurveTo(0, -.09, .13, .05); hull.closePath();
  const hullShape = new THREE.ExtrudeGeometry(hull, { depth: .07, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }); hullShape.translate(0, .02, -.035);
  const sail = new THREE.Shape(); sail.moveTo(0, .07); sail.lineTo(0, .3); sail.lineTo(.12, .09); sail.closePath();
  const sailShape = new THREE.ExtrudeGeometry(sail, { depth: .008, bevelEnabled: false });
  const boats = [0, 1, 2].map(i => { const boat = new THREE.Group(); boat.add(mesh(hullShape, i === 1 ? red : white), mesh(sailShape, white)); boat.scale.setScalar(1.35); group.add(boat); return boat; });
  const from = [[-.9, 2.3], [-.1, 2.5], [-1.7, 2.1]], one = [[-.75, .75], [-.3, .45], [-1.35, .95]], two = [[.72, 1.05], [1.35, 1.25], [.3, .75]];

  group.update = (p, t) => {
    const out = span(p, .3, .36), flicker = out > 0 && out < 1 ? (Math.sin(t * 70) > 0 ? .8 : .1) : 1;
    const a = first((1 - out) * flicker), b = second(ease(span(p, .52, .62)));
    if (a) a.rotation.y = t * .7; b.rotation.y = t * .7 + 1.2;
    boats.forEach((boat, i) => {
      const go = ease(span(p, 0, .3)), turn = ease(span(p, .56 + i * .05, .86 + i * .05));
      const x = from[i][0] + (one[i][0] - from[i][0]) * go, z = from[i][1] + (one[i][1] - from[i][1]) * go;
      boat.position.set(x + (two[i][0] - x) * turn, .02 + Math.sin(t * 1.6 + i * 2) * .012, z + (two[i][1] - z) * turn);
      boat.rotation.set(Math.sin(t * 1.3 + i) * .06, 1.9 - i * .2 - ease(span(p, .5, .62)) * 1.9, Math.sin(t * 1.5 + i * 3) * .08);
    });
  };
  group.floor = null;
  return group;
}

/* ---------- PanTalk: messages that pop ---------- */
export function bubbles() {
  const group = new THREE.Group();
  const shape = (w, h, side) => {
    const s = new THREE.Shape(), r = h / 2, x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .15, bevelSize: .13, bevelSegments: 12, curveSegments: 28 }); g.translate(0, 0, -.05);
    return g;
  };
  const soap = new THREE.MeshPhysicalMaterial({ color: "#eafffb", roughness: .06, metalness: .05, transparent: true, opacity: .8, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 480, clearcoat: 1, envMapIntensity: 1.7 });
  const make = (w, h, side, material, x, y, z) => {
    const b = new THREE.Group(); b.add(mesh(shape(w, h), material));
    const tail = mesh(new THREE.ConeGeometry(.13, .34, 28), material, side * (w / 2 - .12), -h / 2 - .16, 0); tail.rotation.z = side * .55 + Math.PI; b.add(tail);
    b.home = [x, y, z]; group.add(b); return b;
  };
  const a = make(1.25, .42, 1, soap, .38, .85, -.1), b = make(1.05, .42, -1, soap, -.45, .02, .1), c = make(1.1, .42, 1, gloss(ink), .3, -.82, .15);
  const line = (w, x, y, parent, colour) => { const l = mesh(new RoundedBoxGeometry(w, .075, .05, 4, .024), paint(colour, .4), x, y, .215); parent.add(l); };
  line(.82, 0, .08, a, ink); line(.5, -.16, -.09, a, ink); line(.62, 0, .0, b, ink);
  const dots = [-1, 0, 1].map(i => { const d = mesh(new THREE.SphereGeometry(.07, 20, 14), paint("#ffffff", .35), i * .24, 0, .2); c.add(d); return d; });
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 14, 10), soap, 80); drops.castShadow = true; group.add(drops);
  const seeds = Array.from({ length: 80 }, (_, i) => { const u = (i * .618) % 1, q = i * 2.4; return { side: i % 2, x: Math.cos(q) * (.3 + u * .7), y: Math.sin(q) * (.25 + u * .5), z: Math.sin(q * 1.7) * .55, s: .35 + ((i * 7) % 10) / 9 }; });
  const m = new THREE.Matrix4(), v = new THREE.Vector3(), q0 = new THREE.Quaternion(), s = new THREE.Vector3();
  group.update = (p, t) => {
    [[a, 0, .4], [b, .1, .62], [c, .22, 9]].forEach(([bubble, rise, pop], i) => {
      const up = back(span(p, rise * .6, rise * .6 + .12)), swell = span(p, pop - .05, pop), [x, y, z] = bubble.home;
      bubble.visible = p < pop;
      bubble.position.set(x + Math.sin(t * .6 + i * 2) * .04, y + Math.sin(t * .8 + i) * .05, z);
      const last = i === 2 ? ease(span(p, .66, .9)) : 0;
      bubble.position.x -= last * .3; bubble.position.y += last * .85;
      bubble.scale.setScalar(Math.max(.001, (1 + last * .45) * (.55 + .45 * up) * (1 + swell * .13 + swell * Math.sin(t * 40) * .012)));
      bubble.rotation.set(Math.sin(t * .5 + i) * .07, -.28 + Math.sin(t * .4 + i * 2) * .1, Math.sin(t * .6 + i) * .035);
    });
    dots.forEach((dot, i) => { dot.position.y = Math.max(0, Math.sin(t * 4 - i * .7)) * .06; });
    seeds.forEach((seed, i) => {
      const at = seed.side ? .62 : .4, home = (seed.side ? b : a).home, k = span(p, at, at + .34), out = 1 - (1 - k) ** 3;
      v.set(home[0] + seed.x * (.45 + out * 1.1), home[1] + seed.y * (.4 + out * 1.1) - k * k * .55, home[2] + seed.z * out);
      s.setScalar(k <= 0 || k >= 1 ? 0 : seed.s * (1 - k * k));
      drops.setMatrixAt(i, m.compose(v, q0, s));
    });
    drops.instanceMatrix.needsUpdate = true;
  };
  group.floor = -1.5;
  return group;
}
