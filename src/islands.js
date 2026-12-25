/* Nine islands, one for each project, and the little plane that flies between them. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ink, clamp, span, ease, back, mesh, paint, gloss, lathe, print, bugs, form, findings, lighthouses, bubbles } from "./objects.js";

export const box = (w, h, d, material, x = 0, y = 0, z = 0, r = .015) => mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), material, x, y, z);
export const sand = paint("#f1dfb8", .95), grass = paint("#7fa362", .95), stone = paint("#d9d6cd", .95), chalk = paint("#fbf8f0", .7), signal = paint("#ff4a2b", .5), dark = paint(ink, .6), wood = paint("#a8764a", .85);
export const lamp = new THREE.MeshStandardMaterial({ color: "#ffe9b0", emissive: "#ffb43d", emissiveIntensity: 0 });
export const lightWindows = power => { lamp.emissiveIntensity = power * 2.4; };

/* ---------- Land ---------- */

// The sea shader draws its shallows with this same outline.
export const outline = (a, seed) => 1 + .09 * Math.sin(2 * a + seed) + .055 * Math.sin(3 * a + seed * 2.3) + .025 * Math.sin(5 * a + seed * 4.1);

export function land(x, z, r, seed, top = grass, share = .76) {
  const group = new THREE.Group(); group.position.set(x, 0, z);
  const layer = (size, depth, bevel, material, y) => {
    const shape = new THREE.Shape(Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2, d = size * r * outline(a, seed) - bevel; return new THREE.Vector2(Math.cos(a) * d, Math.sin(a) * d); }));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4 });
    geometry.rotateX(-Math.PI / 2);
    group.add(mesh(geometry, material, 0, y, 0));
  };
  layer(1, .02, .07, sand, -.06);
  if (top) layer(share, .05, .05, top, .04);
  group.shore = [x, z, r, seed];
  return group;
}
export const TOP = .14; // height of the grass

export function palms(spots) {
  const trunk = new THREE.CylinderGeometry(.018, .032, .62, 7, 6); trunk.translate(0, .31, 0);
  const a = trunk.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + a.getY(i) ** 2 * .3);
  trunk.computeVertexNormals();
  const leaves = mergeGeometries(Array.from({ length: 7 }, (_, i) => {
    const leaf = new THREE.PlaneGeometry(.36, .1, 6, 2), b = leaf.attributes.position;
    for (let j = 0; j < b.count; j++) { const along = (b.getX(j) + .18) / .36, across = b.getY(j) * Math.sin(Math.PI * Math.min(1, along * .86 + .14)); b.setXYZ(j, along * .34, .05 + along * .1 - along * along * .24 - Math.abs(across) * .55, across); }
    leaf.rotateY(i / 7 * Math.PI * 2 + (i % 2) * .2); leaf.translate(.115, .6, 0); leaf.computeVertexNormals();
    return leaf;
  }));
  const leafy = new THREE.MeshStandardMaterial({ color: "#3f7d4c", roughness: .8, side: THREE.DoubleSide });
  const group = new THREE.Group(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  [[trunk, wood], [leaves, leafy]].forEach(([geometry, material]) => {
    const set = new THREE.InstancedMesh(geometry, material, spots.length);
    spots.forEach(([x, z, s = 1], i) => set.setMatrixAt(i, m.compose(new THREE.Vector3(x, TOP - .02, z), q.setFromAxisAngle(up, i * 2.1 + x), new THREE.Vector3(s, s, s))));
    set.castShadow = true; set.receiveShadow = true; group.add(set);
  });
  return group;
}

const gable = (w, h, d) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
export function house(x, z, turn = 0, size = 1, roof = signal) {
  const g = new THREE.Group(); g.position.set(x, TOP, z); g.rotation.y = turn; g.scale.setScalar(size);
  [[-.15, -.12], [.15, -.12], [-.15, .12], [.15, .12]].forEach(([a, b]) => g.add(mesh(new THREE.CylinderGeometry(.016, .016, .12, 6), wood, a, .05, b)));
  g.add(box(.42, .24, .34, chalk, 0, .23, 0), mesh(gable(.54, .2, .42), roof, 0, .345, 0), box(.09, .15, .02, dark, -.09, .19, .172, .004), box(.1, .08, .02, lamp, .1, .25, .172, .004), box(.02, .08, .1, lamp, .212, .25, 0, .004));
  return g;
}
export function jetty(x, z, turn, length = .7) {
  const g = new THREE.Group(); g.position.set(x, .06, z); g.rotation.y = turn;
  g.add(box(.17, .025, length, wood, 0, .02, length / 2, .006));
  for (let i = 0; i < 3; i++) [-.075, .075].forEach(side => g.add(mesh(new THREE.CylinderGeometry(.012, .012, .2, 6), wood, side, -.02, (i + .7) / 3 * length)));
  return g;
}

/* ---------- FunCloud: a shop that gets defaced, shielded and put back ---------- */
function shop() {
  const g = new THREE.Group();
  g.add(box(1.5, 1.05, .9, chalk, 0, .525, 0, .03), box(1.62, .09, 1.02, dark, 0, 1.09, 0, .02));
  g.add(box(.62, .5, .03, dark, -.34, .5, .45, .01), box(.54, .42, .03, lamp, -.34, .5, .458, .008), box(.34, .74, .03, signal, .4, .38, .45, .01), mesh(new THREE.SphereGeometry(.022, 12, 8), chalk, .29, .38, .48));
  // Striped awning
  const awning = new THREE.Group(); awning.position.set(0, .96, .45); awning.rotation.x = .5;
  for (let i = 0; i < 8; i++) awning.add(box(.19, .03, .34, i % 2 ? chalk : signal, -.665 + i * .19, 0, .16, .008));
  g.add(awning);
  // The sign turns over when the page is defaced
  const face = (text, back, front, tilt) => paint("#ffffff", .6, { map: print(1024, 340, c => {
    c.fillStyle = back; c.fillRect(0, 0, 1024, 340); c.fillStyle = front; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 210px Archivo, sans-serif"; try { c.fontStretch = "expanded"; } catch (_) {}
    c.save(); c.translate(512, 182); c.rotate(tilt); c.fillText(text, 0, 0, 900); c.restore(); }) });
  const sign = new THREE.Group(); sign.position.set(0, 1.47, .1);
  const plane = new THREE.PlaneGeometry(1.24, .41), open = new THREE.Mesh(plane, face("OPEN", "#fffdf6", ink, 0)), hacked = new THREE.Mesh(plane, face("HACKED", "#15181f", "#ff4a2b", -.06));
  open.position.z = .034; hacked.position.z = -.034; hacked.rotation.x = Math.PI;
  sign.add(box(1.32, .48, .06, dark, 0, 0, 0, .02), open, hacked);
  g.add(sign, box(.05, .34, .05, dark, -.7, 1.3, .1, .01), box(.05, .34, .05, dark, .7, 1.3, .1, .01));
  // Paint thrown at the front
  const ooze = gloss("#15181f"), blot = seed => { const s = new THREE.Shape(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, r = 1 + .22 * Math.sin(a * 5 + seed) + .16 * Math.sin(a * 3 + seed * 2); return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); })); return new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); };
  const blots = [[-.42, .52, .17], [.38, .6, .15], [.05, .34, .12], [-.08, .72, .09]].map(([x, y, r], i) => { const b = mesh(blot(i * 2.3), ooze, x, y, .474); b.r = r; g.add(b); return b; });
  // Roof light: red while something is wrong, green once it has been put back
  const bulb = new THREE.MeshStandardMaterial({ color: "#8fd6a8", emissive: "#2fbf6b", emissiveIntensity: .8 }), red = new THREE.Color("#ff3b1f"), green = new THREE.Color("#2fbf6b");
  g.add(mesh(new THREE.CylinderGeometry(.03, .03, .12, 10), dark, .62, 1.19, -.32), mesh(new THREE.SphereGeometry(.075, 20, 14), bulb, .62, 1.3, -.32));
  // The shield
  const shell = new THREE.MeshPhysicalMaterial({ color: "#d8f3ff", roughness: .05, transparent: true, opacity: .2, clearcoat: 1, depthWrite: false, envMapIntensity: 2.2, side: THREE.DoubleSide });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2), shell); dome.renderOrder = 4;
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(1, .014, 8, 90).rotateX(Math.PI / 2), paint("#ffffff", .4)); hoop.position.y = .02;
  g.add(dome, hoop);

  const flies = bugs(4); flies.forEach(fly => g.add(fly));
  const aim = [[-.42, .52, .56], [.38, .6, .56], [.05, .34, .56]], target = new THREE.Vector3(), ahead = new THREE.Vector3();
  const orbit = (fly, t, v) => { const a = t * (.8 + fly.seed * .07) + fly.seed * 2; return v.set(Math.cos(a) * (1.52 + Math.sin(t * .7 + fly.seed) * .1), 1.2 + Math.sin(t * 1.3 + fly.seed * 3) * .32, Math.sin(a) * 1.28); };
  g.update = (p, t) => {
    flies.forEach((fly, i) => {
      const go = i < 3 ? ease(span(p, .08 + i * .06, .24 + i * .06)) * (1 - ease(span(p, .44, .56))) : 0;
      orbit(fly, t, fly.position); orbit(fly, t + .05, ahead);
      if (go > 0) { target.set(...aim[i]); fly.position.lerp(target, go); ahead.lerp(target, go); const over = Math.sin(go * Math.PI) * .4; fly.position.z += over; ahead.z += over - .03; }
      fly.lookAt(g.localToWorld(ahead));
      fly.flap(.5 + Math.sin(t * 60 + i) * .55);
    });
    const wiped = ease(span(p, .62, .74));
    blots.forEach((b, i) => { const s = b.r * back(span(p, .24 + i * .05, .3 + i * .05)) * (1 - wiped); b.visible = s > .002; b.scale.set(s, s, Math.max(.05, s * 1.4)); });
    sign.rotation.x = Math.PI * (ease(span(p, .3, .38)) + ease(span(p, .7, .79)));
    const up = back(span(p, .44, .58)); dome.visible = hoop.visible = up > .01;
    dome.scale.set(1.22 * up, 1.95 * up, 1.02 * up); hoop.scale.set(1.22 * up, 1, 1.02 * up);
    const alarm = p > .24 && p < .77; bulb.color.copy(alarm ? red : green); bulb.emissive.copy(alarm ? red : green); bulb.emissiveIntensity = alarm ? 1.4 + Math.sin(t * 9) * 1.1 : .8;
  };
  return g;
}

/* ---------- One maker per project ---------- */

// size: how much room the island needs in the frame. eye: height the camera looks at. pin: where its name goes on the map.
export const wrap = (parts, lands, size, eye, update, pin) => {
  const group = new THREE.Group(); [...lands, ...parts].forEach(part => group.add(part));
  Object.assign(group, { shores: lands.map(l => l.shore), size, eye, pin, update: update || (() => {}) });
  return group;
};

const makers = {
  "threat-nexus"() {
    const store = shop(); store.position.set(0, TOP, -.08); store.rotation.y = -.2;
    return wrap([store, palms([[-1.32, -.3, 1.05], [-1.2, .5, .8], [1.32, -.42, 1.1]]), jetty(1.42, .62, 1.15, .7)], [land(0, 0, 1.68, .6)], 1.68, .86, (p, t) => store.update(p, t));
  },
  "data-governance"() {
    const sheet = form(); sheet.scale.setScalar(.82); sheet.position.set(0, TOP + 1.22, .02);
    const posts = [-.55, .55].map(x => { const post = box(.09, 2.2, .09, wood, x, TOP + 1.05, -.2); post.rotation.x = -.1; return post; });
    const board = box(1.86, 2.32, .06, wood, .02, TOP + 1.215, -.1); board.rotation.x = -.1;
    const holder = new THREE.Group(); holder.add(sheet, board, ...posts); holder.rotation.y = -.2;
    return wrap([holder, house(1.12, .42, -.5, .85, dark), palms([[-1.15, -.2, 1], [-1.05, .45, .75], [1.05, -.6, 1.1]])], [land(0, 0, 1.6, 2.2)], 1.62, 1, (p, t) => sheet.update(p, t));
  },
  cspm() {
    const yard = findings(); yard.position.set(0, TOP, .02);
    return wrap([yard, palms([[-1.9, -.62, .95], [-2.02, .3, .8], [1.86, -.72, 1]]), house(1.98, .3, -.5, .72, dark)], [land(0, 0, 2.45, 4.4, stone, .9)], 2.15, .42, (p, t) => yard.update(p, t));
  },
  omniverse() {
    const lights = lighthouses();
    return wrap([lights], [land(-1.15, -.35, .62, 1.3, null), land(1.2, .15, .55, 3.7, null)], 1.95, .85, (p, t) => lights.update(p, t), 1.25);
  },
  pantalk() {
    const talk = bubbles(); talk.scale.setScalar(.66); talk.position.set(0, 1.42, .1);
    return wrap([talk, house(-1.28, .28, .5, 1.05), house(1.3, .02, -.45, 1.05, dark), palms([[-1.72, -.02, .9], [1.72, -.28, .95]])], [land(-1.35, .2, .74, .9), land(1.35, -.05, .74, 5.2)], 1.95, .95, (p, t) => talk.update(p, t), 1.2);
  },
  niyyah() {
    const gold = gloss("#e0a526"), teal = gloss("#1b8a83"), g = new THREE.Group(); g.position.set(-.1, TOP, -.05);
    g.add(box(1.25, .1, 1.05, stone, 0, .05, 0), box(.98, .58, .82, chalk, 0, .38, 0), box(1.06, .06, .9, chalk, 0, .69, 0));
    g.add(mesh(lathe([[0, .52], [.05, .46], [.22, .36], [.34, .2], [.35, .06], [.31, 0]], 48), teal, 0, .72, 0));
    const arch = new THREE.Shape(); arch.moveTo(-.09, 0); arch.lineTo(-.09, .24); arch.quadraticCurveTo(-.08, .33, 0, .4); arch.quadraticCurveTo(.08, .33, .09, .24); arch.lineTo(.09, 0);
    [-.29, 0, .29].forEach((x, i) => { const door = mesh(new THREE.ExtrudeGeometry(arch, { depth: .02, bevelEnabled: false }), i === 1 ? dark : lamp, x, .1, .402); g.add(door); });
    g.add(mesh(new THREE.CylinderGeometry(.1, .12, 1.45, 24), chalk, .74, .72, -.2), mesh(new THREE.CylinderGeometry(.16, .13, .06, 24), chalk, .74, 1.32, -.2), mesh(new THREE.ConeGeometry(.115, .3, 24), teal, .74, 1.6, -.2));
    [[0, 1.3, 0, 1], [.74, 1.83, -.2, .8]].forEach(([x, y, z, s]) => { const moon = mesh(new THREE.TorusGeometry(.055, .013, 8, 24, Math.PI * 1.5), gold, x, y, z); moon.rotation.z = Math.PI * .5; moon.scale.setScalar(s); g.add(moon); });
    return wrap([g, palms([[-1.05, .3, 1], [-1, -.45, .85], [.95, .62, .8]])], [land(0, 0, 1.45, 3.1)], 1.55, .75);
  },
  smartchef() {
    const g = new THREE.Group(); g.position.set(0, TOP, 0);
    const pot = gloss("#ff5a2e", { roughness: .35 });
    g.add(mesh(new THREE.CylinderGeometry(.75, .78, .09, 48), dark, 0, .04, 0));
    g.add(mesh(lathe([[0, .1], [.62, .1], [.7, .18], [.72, .75], [.76, .78], [.7, .8]], 56), pot, 0, 0, 0));
    g.add(mesh(new THREE.CylinderGeometry(.68, .68, .02, 48), paint("#f3c14b", .5), 0, .72, 0));
    [-1, 1].forEach(side => { const ear = mesh(new THREE.TorusGeometry(.12, .035, 10, 24), dark, side * .78, .6, 0); ear.rotation.x = Math.PI / 2; g.add(ear); });
    const veg = [["#3f7d4c", .1, -.2, .13], ["#e02d12", -.25, .12, .14], ["#fbf8f0", .3, .18, .12], ["#3f7d4c", -.12, -.32, .1], ["#e02d12", .32, -.24, .1]].map(([c, x, z, r]) => { const v = mesh(new THREE.SphereGeometry(r, 20, 14), paint(c, .5), x, .74, z); g.add(v); return v; });
    const handle = mesh(new THREE.CylinderGeometry(.03, .03, 1.1, 12), wood, .28, 1.12, .02); handle.rotation.z = -.5; g.add(handle);
    const price = print(420, 260, c => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, 420, 260); c.fillStyle = ink; c.textAlign = "center"; c.font = "850 150px Archivo, sans-serif"; c.fillText("RM ?", 210, 182, 380); });
    const tag = mesh(new THREE.PlaneGeometry(.62, .38), paint("#ffffff", .8, { map: price, side: THREE.DoubleSide }), -.18, .42, .755); tag.rotation.set(-.03, -.2, -.05); g.add(tag);
    const steam = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: .75, roughness: 1 }), puffs = [0, 1, 2, 3].map(() => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 3), steam); g.add(s); return s; });
    return wrap([g, palms([[-1.1, -.35, 1], [1.12, .25, .85]])], [land(0, 0, 1.45, 5.6)], 1.55, .78, (p, t) => {
      veg.forEach((v, i) => { const k = span(p, i * .14, i * .14 + .3), fall = 1 - k * k; v.visible = k > 0; v.position.y = .73 + fall * 1.5 + Math.sin(t * 2 + i * 1.7) * .025 - Math.sin(span(p, i * .14 + .3, i * .14 + .44) * Math.PI) * .07; });
      puffs.forEach((s, i) => { const k = (t * .22 + i / 4) % 1; s.position.set(-.18 + Math.sin(k * 5 + i * 2) * .13, .95 + k * 1.05, -.05); s.scale.setScalar(Math.sin(k * Math.PI) * (.6 + k * .7) + .001); });
    });
  },
  aegis() {
    const g = new THREE.Group(); g.position.set(0, TOP, 0);
    const leds = [], rack = (x, z, sick) => {
      g.add(box(.42, 1.05, .42, dark, x, .55, z, .03));
      for (let i = 0; i < 5; i++) { g.add(box(.34, .13, .02, paint("#22344c", .5), x, .2 + i * .18, z + .215, .006)); const light = new THREE.MeshBasicMaterial({ color: sick ? "#ff4a2b" : "#7be0a5" }); g.add(mesh(new THREE.SphereGeometry(.017, 8, 6), light, x + .12, .2 + i * .18, z + .23)); leds.push([light, sick, i]); }
    };
    rack(-.62, -.12, false); rack(-.12, -.22, false); rack(.62, .22, true);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.68, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#dff1ff", roughness: .05, transparent: true, opacity: .26, clearcoat: 1, envMapIntensity: 2, side: THREE.DoubleSide, depthWrite: false }));
    dome.scale.y = 1.95; const ring = mesh(new THREE.TorusGeometry(.68, .035, 10, 56).rotateX(Math.PI / 2), signal, 0, 0, 0), shield = new THREE.Group(); shield.add(dome, ring); g.add(shield); ring.position.y = .03; dome.renderOrder = 3;
    return wrap([g, palms([[-1.12, .4, .95], [-.95, -.68, 1.05]])], [land(0, 0, 1.45, 1.9, stone, .82)], 1.55, .72, (p, t) => {
      const k = back(span(p, .15, .45)); shield.position.set(.62, (1 - k) * 1.5, .22); shield.scale.setScalar(Math.max(.001, ease(span(p, .1, .3))));
      leds.forEach(([light, sick, i]) => light.color.set(sick ? (Math.sin(t * 6 + i) > 0 ? "#ff4a2b" : "#5a1a12") : Math.sin(t * 2 + i * 2) > -.6 ? "#7be0a5" : "#2b5d48"));
    });
  },
  funtechpay() {
    const bill = print(640, 1000, c => {
      c.fillStyle = "#fffdf6"; c.fillRect(0, 0, 640, 1000); c.fillStyle = ink; c.textAlign = "center";
      c.font = "850 92px Archivo, sans-serif"; c.fillText("RM 48.00", 320, 150, 560); c.fillRect(60, 200, 520, 8);
      const n = 17, u = 26, x0 = 320 - n * u / 2, y0 = 262, on = (x, y) => ((x * 7 + y * 13 + x * y * 3) % 5) < 2;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const corner = [[0, 0], [n - 7, 0], [0, n - 7]].find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7); const q = corner && [x - corner[0], y - corner[1]]; if (corner ? (Math.max(Math.abs(q[0] - 3), Math.abs(q[1] - 3)) !== 2) : on(x, y)) c.fillRect(x0 + x * u, y0 + y * u, u + .5, u + .5); }
      c.font = "650 54px Archivo, sans-serif"; c.fillText("2 people", 320, 800); c.fillText("RM 24.00 each", 320, 876);
    });
    const paper = paint("#ffffff", .8, { map: bill, side: THREE.DoubleSide }), tear = Array.from({ length: 13 }, (_, i) => [(i % 2 ? .035 : -.035), i / 12]);
    const half = side => {
      const s = new THREE.Shape(); s.moveTo(side < 0 ? -.6 : .6, 0); tear.forEach(([x, y]) => s.lineTo(x, y * 1.88)); s.lineTo(side < 0 ? -.6 : .6, 1.88); s.closePath();
      const g = new THREE.ShapeGeometry(s, 8), a = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < a.count; i++) uv.setXY(i, a.getX(i) / 1.2 + .5, a.getY(i) / 1.88);
      const m = mesh(g, paper); m.position.y = TOP + .02; return m;
    };
    const left = half(-1), right = half(1), coin = gloss("#e9b32e"), coins = [];
    [[-1.02, .35, 5], [1.02, .35, 5]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) { const c = mesh(new THREE.CylinderGeometry(.2, .2, .06, 36), coin, x + Math.sin(i * 3) * .02, TOP + .04 + i * .066, z); coins.push(c); } });
    return wrap([left, right, ...coins, palms([[-1, -.45, .95], [1.05, -.5, .85]])], [land(0, 0, 1.5, 4.9)], 1.55, .9, p => {
      const k = ease(span(p, .2, .55)); left.position.set(-.06 - k * .2, TOP + .02, k * .1); right.position.set(.06 + k * .2, TOP + .02, k * .1); left.rotation.set(-.08, k * .2, k * .06); right.rotation.set(-.08, -k * .2, -k * .06);
      coins.forEach((c, i) => { const show = back(span(p, .5 + (i % 5) * .06, .62 + (i % 5) * .06)); c.scale.setScalar(Math.max(.001, show)); });
    });
  }
};
export const slugs = Object.keys(makers);
export const makeIsland = slug => makers[slug]();

/* ---------- The plane ---------- */

export function plane() {
  const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
  const hull = gloss("#ffffff"), red = gloss("#ff4a2b"), navy = gloss(ink), glass = gloss("#24466b", { roughness: .1 });
  const fuselage = lathe([[0, -.95], [.045, -.92], [.09, -.6], [.15, -.2], [.185, .15], [.19, .42], [.165, .6], [.12, .68], [0, .7]], 40); fuselage.rotateX(Math.PI / 2);
  const shell = mesh(fuselage, hull); shell.scale.y = 1.12;
  const nose = mesh(lathe([[.171, .56], [.168, .6], [.125, .69], [.05, .74], [0, .75]], 40).rotateX(Math.PI / 2), red); nose.scale.set(1.02, 1.14, 1.0);
  const cabin = mesh(new THREE.SphereGeometry(.17, 28, 18), glass, 0, .13, .22); cabin.scale.set(.88, .85, 1.55);
  const wing = box(2.5, .055, .44, red, 0, .29, .16, .026), stripe = [-.98, .98].map(x => box(.2, .058, .444, hull, x, .29, .16, .026));
  const struts = [-1, 1].map(s => { const m = mesh(new THREE.CylinderGeometry(.013, .013, .62, 8), hull, s * .42, .1, .16); m.rotation.z = s * -1.02; return m; });
  const tail = box(.86, .04, .24, red, 0, .06, -.82, .018), finShape = new THREE.Shape([[-.98, .04], [-.62, .04], [-.8, .42], [-.98, .44]].map(([a, b]) => new THREE.Vector2(a, b)));
  const fin = mesh(new THREE.ExtrudeGeometry(finShape, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3 }).rotateY(-Math.PI / 2), red, .017, 0, 0);
  const floats = [-1, 1].flatMap(s => { const f = mesh(new THREE.CapsuleGeometry(.075, .85, 8, 20).rotateX(Math.PI / 2), hull, s * .3, -.36, .12); f.scale.y = .85; return [f, ...[-.12, .36].map(z => { const leg = mesh(new THREE.CylinderGeometry(.013, .013, .3, 8), navy, s * .22, -.22, z); leg.rotation.z = s * .5; return leg; })]; });
  const prop = new THREE.Group(); prop.position.z = .77; prop.add(box(.05, .62, .015, navy, 0, 0, 0, .007), mesh(new THREE.SphereGeometry(.045, 16, 12), navy));
  const blur = new THREE.Mesh(new THREE.CircleGeometry(.32, 40), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false })); blur.position.z = .775;
  body.add(shell, nose, cabin, wing, ...stripe, ...struts, tail, fin, ...floats, prop, blur);

  // The banner behind it is a strip of cloth; its texture carries the words.
  const words = print(1536, 224, c => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 1536, 224); c.fillStyle = "#ff4a2b"; c.fillRect(0, 0, 26, 224); c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "800 142px Archivo, sans-serif"; try { c.letterSpacing = "-4px"; } catch (_) {} c.fillText("Open to cloud roles", 785, 120, 1420); });
  const long = 3.5, cloth = new THREE.PlaneGeometry(long, .51, 60, 3), rest = cloth.attributes.position.clone();
  const banner = new THREE.Group(), flag = mesh(cloth, paint("#ffffff", .85, { map: words, side: THREE.DoubleSide })); flag.receiveShadow = false;
  const ropes = [1, -1].map(s => { const from = new THREE.Vector3(0, 0, -.95), to = new THREE.Vector3(0, s * .24, -1.62), rope = mesh(new THREE.CylinderGeometry(.006, .006, from.distanceTo(to), 5), navy); rope.position.copy(from).add(to).multiplyScalar(.5); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); return rope; });
  banner.add(flag, ...ropes); group.add(banner);
  const at = cloth.attributes.position;
  group.update = (t, withBanner, moored) => {
    prop.rotation.z = moored ? .5 : t * 38; blur.visible = !moored;
    body.rotation.z = Math.sin(t * .9) * .05;
    banner.visible = withBanner;
    if (!withBanner) return;
    for (let i = 0; i < at.count; i++) {
      const along = rest.getX(i) / long + .5, y = rest.getY(i), sway = along * along;
      at.setXYZ(i, Math.sin(along * 9 - t * 4.2) * .11 * Math.sqrt(along) + y * Math.sin(along * 5 - t * 3) * .12, y + Math.sin(along * 6 - t * 3.1) * .07 * sway, -1.62 - along * long);
    }
    at.needsUpdate = true; cloth.computeVertexNormals();
  };
  return group;
}
