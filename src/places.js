/* Islands for the pages that aren't projects. Each one is made of things that page talks about. */
import * as THREE from "three";
import { ink, mesh, paint, gloss, print } from "./objects.js";
import { TOP, box, land, palms, house, jetty, wrap, stone, chalk, signal, dark, wood, lamp } from "./islands.js";

const rod = (r, h, material, x, y, z) => mesh(new THREE.CylinderGeometry(r, r, h, 10), material, x, y, z);
// A thin bar between two points.
function strut(a, b, r, material) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), m = mesh(new THREE.CylinderGeometry(r, r, from.distanceTo(to), 8), material);
  m.position.copy(from).add(to).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
  return m;
}
const steel = paint("#8d99a8", .5), glow = new THREE.MeshStandardMaterial({ color: "#bfe6f2", emissive: "#5fb9d6", emissiveIntensity: .5, roughness: .4 });

const makers = {
  /* About: home, a camera on a tripod, and the plane tied up at the jetty (world.js puts it there). */
  home() {
    const camera = new THREE.Group(), head = new THREE.Group(); camera.position.set(.72, TOP, .3);
    [0, 1, 2].forEach(i => { const a = i / 3 * Math.PI * 2 + .5; camera.add(strut([Math.cos(a) * .2, 0, Math.sin(a) * .2], [0, .56, 0], .012, dark)); });
    head.position.y = .66; head.add(box(.34, .22, .15, dark, 0, 0, 0, .03), box(.12, .06, .1, dark, 0, .13, 0, .02), mesh(new THREE.CylinderGeometry(.08, .085, .16, 28).rotateX(Math.PI / 2), dark, 0, 0, .14), mesh(new THREE.CylinderGeometry(.062, .062, .02, 28).rotateX(Math.PI / 2), gloss("#24466b", { roughness: .08 }), 0, 0, .222), box(.04, .025, .03, signal, .11, .12, .02, .008));
    const flash = new THREE.Mesh(new THREE.SphereGeometry(.1, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false })); flash.position.set(0, .14, .08); head.add(flash);
    camera.add(head);
    return wrap([house(-.5, -.1, .32, 2.05), camera, palms([[-1.3, .1, 1.15], [-1.02, -.75, 1.35], [.55, -.82, 1.2], [.98, -.35, .85]]), jetty(.92, 1.12, .62, .8)], [land(0, 0, 1.68, 2.6)], 2.05, .5, (p, t) => {
      head.rotation.y = .9 + Math.sin(t * .45) * .5;
      const k = (t % 6.5) / .3; flash.visible = k < 1; flash.material.opacity = 1 - k; flash.scale.setScalar(.5 + k * 2);
    });
  },

  /* Experience: the UTeM computer lab, the switches and CCTV from the internship, and the cruise ship at Port Klang. */
  work() {
    const lab = new THREE.Group(); lab.position.set(-.42, TOP, .32); lab.rotation.y = .22;
    [[-.72, -.2], [0, -.2], [.72, -.2], [-.72, .55], [0, .55], [.72, .55]].forEach(([x, z], i) => {
      lab.add(box(.6, .03, .34, wood, x, .3, z, .01), ...[-.26, .26].map(a => box(.03, .3, .28, dark, x + a, .15, z, .008)), box(.36, .24, .025, dark, x, .5, z - .04, .012), box(.32, .2, .01, i === 4 ? lamp : glow, x, .5, z - .024, .004), box(.05, .1, .04, dark, x, .36, z - .05, .006), box(.26, .012, .09, chalk, x, .322, z + .09, .004));
    });
    const mast = new THREE.Group(), eye = new THREE.Group(); mast.position.set(1.42, TOP, .5);
    mast.add(rod(.028, 1.5, steel, 0, .75, 0), box(.24, .3, .16, chalk, 0, .42, .04, .02)); eye.position.y = 1.46;
    eye.add(box(.17, .14, .4, chalk, 0, 0, .12, .03), mesh(new THREE.CylinderGeometry(.05, .05, .05, 20).rotateX(Math.PI / 2), dark, 0, 0, .33), box(.2, .02, .44, chalk, 0, .085, .14, .008)); eye.rotation.x = .3;
    const spin = new THREE.Group(); spin.position.y = 0; spin.add(eye); mast.add(spin);
    const leds = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.016, .016, .01), new THREE.MeshBasicMaterial({ color: "#7be0a5" })); m.position.set(-.075 + (i % 4) * .05, .46 - Math.floor(i / 4) * .07, .125); mast.add(m); return m; });

    const ship = new THREE.Group(); ship.position.set(.35, 0, -1.95); ship.rotation.y = .1;
    const hull = new THREE.Shape(); hull.moveTo(-1.75, .02); hull.lineTo(-1.82, .44); hull.lineTo(2.05, .5); hull.quadraticCurveTo(1.72, .24, 1.6, .02); hull.closePath();
    const hullShape = new THREE.ExtrudeGeometry(hull, { depth: .5, bevelEnabled: true, bevelSize: .05, bevelThickness: .09, bevelSegments: 4 }); hullShape.translate(0, 0, -.25);
    ship.add(mesh(hullShape, gloss(ink)), box(3.3, .06, .6, chalk, -.05, .51, 0, .02));
    [[2.7, .2, -.12], [2.45, .2, -.16], [1.9, .2, -.1]].forEach(([w, h, x], i) => { ship.add(box(w, h, .5 - i * .06, chalk, x, .64 + i * .215, 0, .03), box(w - .16, .05, .51 - i * .06, i === 1 ? lamp : dark, x, .65 + i * .215, 0, .006)); });
    ship.add(mesh(new THREE.CylinderGeometry(.13, .16, .36, 28), signal, -.62, 1.33, 0), mesh(new THREE.CylinderGeometry(.134, .134, .06, 28), chalk, -.62, 1.38, 0), rod(.012, .4, steel, .55, 1.35, 0));
    return wrap([lab, mast, ship, palms([[-1.86, -.35, 1.1], [-1.7, .75, .85], [1.95, -.05, 1]])], [land(0, .2, 2.1, 4.4, stone, .9)], 2.35, .62, (p, t) => {
      spin.rotation.y = -.5 + Math.sin(t * .5) * .9;
      leds.forEach((led, i) => led.material.color.set(Math.sin(t * (3 + i * .7) + i * 2) > -.2 ? "#7be0a5" : "#2b5d48"));
      ship.position.y = Math.sin(t * .7) * .018; ship.rotation.z = Math.sin(t * .55) * .006;
    });
  },

  /* Education: a network switch, then a laptop, then a cloud. The same three steps as the dates below it. */
  school() {
    const plug = new THREE.Group(); plug.position.set(-1.8, TOP, .3); plug.rotation.y = .28;
    plug.add(box(1.02, .36, .56, dark, 0, .24, 0, .04), box(.96, .28, .02, paint("#22344c", .5), 0, .24, .275, .01));
    const lights = [];
    for (let i = 0; i < 10; i++) {
      const x = -.36 + (i % 5) * .18, y = i < 5 ? .305 : .17;
      plug.add(box(.115, .085, .02, paint("#05090f", .6), x, y, .286, .006));
      const light = new THREE.Mesh(new THREE.BoxGeometry(.03, .014, .01), new THREE.MeshBasicMaterial({ color: "#7be0a5" })); light.position.set(x, y + .055, .29); plug.add(light); lights.push(light);
    }
    // Patch cables, plugged in and running off into the sea.
    [["#ff4a2b", 0, -.5], ["#f3c14b", 6, -.12], ["#fbf8f0", 3, .22], ["#2b86d9", 9, .6]].forEach(([colour, port, out]) => {
      const x = -.36 + (port % 5) * .18, y = port < 5 ? .305 : .17, line = new THREE.CatmullRomCurve3([[x, y, .28], [x, y, .4], [x * .8 + out * .2, .05, .56], [out, .02, .78], [out * 1.25, -.2, 1.1]].map(p => new THREE.Vector3(...p)));
      plug.add(mesh(new THREE.TubeGeometry(line, 28, .021, 8), paint(colour, .5)), box(.075, .065, .07, paint(colour, .5), x, y, .31, .012));
    });
    const lap = new THREE.Group(); lap.position.set(-.02, TOP, .1); lap.rotation.y = -.12;
    const code = print(640, 400, c => { c.fillStyle = "#10304f"; c.fillRect(0, 0, 640, 400); [[40, 200, "#ff7a55"], [70, 330, "#cfe4f5"], [70, 260, "#7fd0c4"], [100, 380, "#cfe4f5"], [70, 180, "#ffcf5a"], [40, 120, "#ff7a55"]].forEach(([x, w, f], i) => { c.fillStyle = f; c.fillRect(x, 48 + i * 54, w, 22); }); });
    const lid = new THREE.Group(); lid.position.set(0, .07, -.3); lid.rotation.x = -.28;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, .66), new THREE.MeshStandardMaterial({ map: code, emissive: "#ffffff", emissiveMap: code, emissiveIntensity: .45, roughness: .5 })); screen.position.set(0, .39, .026);
    lid.add(box(1.16, .78, .045, steel, 0, .39, 0, .03), screen);
    lap.add(box(1.16, .06, .74, steel, 0, .04, .06, .025), box(1, .012, .34, dark, 0, .073, -.04, .006), box(.32, .01, .18, paint("#a7b1bd", .5), 0, .073, .28, .006), lid);
    const sky = new THREE.Group(), fluff = paint("#ffffff", .95);
    [[0, 0, 0, .34], [-.34, -.06, .02, .24], [.36, -.05, 0, .27], [.14, .2, -.04, .27], [-.16, .14, .05, .24], [.62, -.12, .02, .16], [-.58, -.12, 0, .16]].forEach(([x, y, z, r]) => sky.add(mesh(new THREE.IcosahedronGeometry(r, 5), fluff, x, y, z)));
    const post = rod(.045, .3, wood, 1.8, TOP + .14, .3), rope = mesh(new THREE.CylinderGeometry(.01, .01, 1, 6), dark);
    const bridge = (ax, az, bx, bz) => { const g = new THREE.Group(), long = Math.hypot(bx - ax, bz - az); g.position.set((ax + bx) / 2, .1, (az + bz) / 2); g.rotation.y = -Math.atan2(bz - az, bx - ax); for (let i = 0; i < 7; i++) g.add(box(long / 7 - .03, .025, .2, wood, (i - 3) * long / 7, 0, 0, .005)); return g; };
    return wrap([plug, lap, sky, post, rope, bridge(-1.32, .36, -.7, .2), bridge(.72, .14, 1.2, .24), palms([[-2.18, .12, .75], [.55, -.42, .9], [2.3, .12, .95], [2.12, .72, .7]])],
      [land(-1.8, .35, .66, 1.1, undefined, .8), land(0, .08, .9, 3.3, undefined, .8), land(1.82, .28, .78, 5.5, undefined, .8)], 2.35, .68, (p, t) => {
        lights.forEach((light, i) => light.material.color.set(Math.sin(t * (4 + i * .6) + i * 2.3) > -.1 ? "#7be0a5" : "#2b5d48"));
        const y = TOP + 1.28 + Math.sin(t * .8) * .06, x = 1.82 + Math.sin(t * .5) * .05; sky.position.set(x, y, .22);
        const low = TOP + .28, high = y - .24; rope.position.set((1.8 + x) / 2, (low + high) / 2, .28); rope.scale.y = high - low; rope.rotation.z = (1.8 - x) * .9;
      });
  },

  /* Certificates: signal flags on a mast, one for every certificate on the page. */
  flags() {
    const g = new THREE.Group(); g.position.set(0, TOP, 0); const HIGH = 2.45;
    g.add(mesh(new THREE.CylinderGeometry(.03, .05, HIGH, 14), chalk, 0, HIGH / 2, 0), mesh(new THREE.SphereGeometry(.07, 20, 14), gloss("#e9b32e"), 0, HIGH + .04, 0), mesh(new THREE.CylinderGeometry(.2, .26, .14, 28), stone, 0, .06, 0));
    const pattern = draw => paint("#ffffff", .85, { side: THREE.DoubleSide, map: print(192, 132, draw) }), all = (c, f) => { c.fillStyle = f; c.fillRect(0, 0, 192, 132); };
    const white = "#fffdf6", red = "#ff4a2b", gold = "#f3c14b", blue = "#1f6fb5";
    const cloths = [
      c => all(c, red), c => { all(c, white); c.fillStyle = blue; c.fillRect(0, 50, 192, 32); c.fillRect(80, 0, 32, 132); },
      c => { all(c, gold); c.fillStyle = ink; c.fillRect(96, 0, 96, 132); }, c => { all(c, blue); c.fillStyle = white; c.fillRect(48, 33, 96, 66); },
      c => { all(c, white); c.fillStyle = red; c.fillRect(0, 0, 96, 66); c.fillRect(96, 66, 96, 66); }, c => { all(c, red); c.fillStyle = gold; c.beginPath(); c.arc(96, 66, 36, 0, 7); c.fill(); }, c => { all(c, white); c.fillStyle = ink; c.fillRect(0, 0, 64, 132); c.fillStyle = red; c.fillRect(128, 0, 64, 132); }
    ].map(pattern);
    const count = Math.max(4, document.querySelectorAll(".certs li").length || 20), feet = [[-1.5, .5], [1.5, .42], [-1.02, -.95], [1.04, -.95]], per = Math.ceil(count / 4);
    // Three waves shared by all the flags keeps this cheap.
    const waves = [0, 1, 2].map(() => new THREE.PlaneGeometry(.33, .23, 8, 1).translate(.165, -.125, 0)), rest = waves[0].attributes.position.clone();
    const rig = [];
    feet.forEach(([x, z], line) => {
      g.add(strut([0, HIGH - .05, 0], [x, .03, z], .007, dark), box(.09, .1, .09, wood, x, .03, z));
      for (let i = 0; i < per && line * per + i < count; i++) {
        const k = .1 + i / per * .82, flag = mesh(waves[(i + line) % 3], cloths[(line * 3 + i * 2) % 7]);
        flag.position.set(x * k, (HIGH - .05) * (1 - k) + .03 * k, z * k); flag.rotation.y = x < 0 ? .35 : .1; if (x < 0) flag.position.x -= .02; rig.push(flag); g.add(flag);
      }
    });
    return wrap([g, house(.62, .62, -.35, .8, dark), palms([[-1.16, -.1, .9], [1.2, -.2, 1.05], [-.5, .95, .7]])], [land(0, 0, 1.78, .3)], 2, 1.02, (p, t) => {
      waves.forEach((wave, n) => { const a = wave.attributes.position; for (let i = 0; i < a.count; i++) { const x = rest.getX(i); a.setZ(i, Math.sin(x * 14 - t * 5 + n * 2) * .035 * (x / .33)); a.setY(i, rest.getY(i) + Math.sin(x * 9 - t * 3.4 + n) * .014 * (x / .33)); } a.needsUpdate = true; wave.computeVertexNormals(); });
    });
  },

  /* A page that doesn't exist: open water. */
  lost: () => wrap([], [], 1.9, .5)
};
export const makePlace = name => makers[name]();
