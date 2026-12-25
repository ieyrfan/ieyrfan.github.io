/* One world, one canvas, and the places on the site you can see it from:
   hero     the plane over the clouds            voyage   the flight past five projects
   chart    all nine islands from above, where you can fly the plane yourself
   case     one island, in a project's header    atlas    nine islands beside the skills, showing where each was used
   top      an island of its own in the header of every other page
   contact  the plane again, in the evening sky
   Light, sea and rain follow the sky that sky.js publishes. */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clamp, ease } from "./objects.js";
import { slugs, makeIsland, plane as makePlane, lightWindows } from "./islands.js";
import { sea as makeSea, veil as makeVeil, SHORES } from "./sea.js";
import { cable } from "./cable.js";
import { makePlace } from "./places.js";

const $ = selector => document.querySelector(selector), root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)").matches;
const mix = (a, b, t) => a + (b - a) * t, rad = Math.PI / 180, FOV = 28, REACH = 2 * Math.tan(FOV / 2 * rad);
const main = slugs.slice(0, 5);
const seats = { hero: $(".dive-view"), voyage: $("#worldStage"), chart: $("#chart"), case: $(".case-top"), contact: $("#contact"), atlas: $("#atlas") };
const spots = { voyage: $("#stageSpot"), case: $("#caseWorld") };
const tops = [...document.querySelectorAll(".page-top[data-place]")];
tops.forEach((el, i) => { seats[`top${i}`] = el; spots[`top${i}`] = el.querySelector(".top-world"); });

// The thin white line behind the plane while someone is flying it.
function wake3() {
  const N = 60, at = new Float32Array(N * 6), fade = new Float32Array(N * 2), index = [], points = [];
  for (let i = 0; i < N; i++) { fade[i * 2] = fade[i * 2 + 1] = 1 - i / (N - 1); if (i < N - 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute("position", new THREE.BufferAttribute(at, 3)); geometry.setAttribute("fade", new THREE.BufferAttribute(fade, 1)); geometry.setIndex(index);
  const line = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: "attribute float fade;varying float f;void main(){f=fade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying float f;void main(){gl_FragColor=vec4(1.,1.,1.,f*f*.5);}" }));
  line.frustumCulled = false; line.visible = false;
  line.reset = () => { points.length = 0; };
  line.follow = (x, y, z, dir) => {
    if (!points.length || Math.hypot(points[0][0] - x, points[0][2] - z) > .13) { points.unshift([x, y, z, dir]); if (points.length > N) points.pop(); }
    for (let i = 0; i < N; i++) { const [a, b, c, d] = i ? points[Math.min(i, points.length - 1)] : [x, y, z, dir], w = .02 + i / N * .035; at.set([a - Math.cos(d) * w, b, c + Math.sin(d) * w, a + Math.cos(d) * w, b, c - Math.sin(d) * w], i * 6); }
    geometry.attributes.position.needsUpdate = true;
  };
  return line;
}

function start() {
  const canvas = document.createElement("canvas");
  canvas.className = "world"; canvas.setAttribute("aria-hidden", "true");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  let quality = touch ? 1.5 : 1.75;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .1, 120);
  const studio = new THREE.PMREMGenerator(renderer);
  scene.environment = studio.fromScene(new RoomEnvironment(), .04).texture; studio.dispose();
  const sun = new THREE.DirectionalLight("#ffffff", 2.9);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 1024 : 2048); sun.shadow.radius = 4; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target);
  const water = makeSea(), veil = makeVeil(), plane = makePlane();
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .26, depthWrite: false }));
  shade.receiveShadow = true;
  scene.add(water, veil, plane, shade);
  const islands = Object.fromEntries(slugs.map(slug => { const island = makeIsland(slug); island.lift = 0; scene.add(island); return [slug, island]; }));

  const places = {};
  const place = name => places[name] ||= (() => { const island = makePlace(name); scene.add(island); return island; })();

  /* ---------- What joins the islands ---------- */

  // Five in a row on the home page. On the map they form a ring, so losing one line cuts nobody off.
  const berth = i => [i % 2 ? 2.4 : -2.4, -i * 16];
  const wideMap = [[2.6, -5.4], [8.6, -5.7], [-7.4, 1.5], [-1.5, .7], [4.2, .1], [9.6, .3], [-4.4, 6.7], [1.4, 6.1], [7.2, 6]];
  const tallMap = [[-2.5, -12.1], [2.5, -10.3], [-2.3, -6.6], [2.6, -4.6], [-2.4, -.9], [2.4, 1], [-2.5, 4.7], [2.4, 6.5], [-2.2, 10.3]];
  const join = (map, pairs) => cable(pairs.map(([a, b, bow]) => [map[a], map[b], bow]), .055);
  const lines = {
    row: cable([[[-7, 15], berth(0), .1], ...[0, 1, 2, 3].map(i => [berth(i), berth(i + 1), .16])], .045),
    wide: join(wideMap, [[0, 1, .12], [1, 5, .14], [5, 4, .12], [4, 3, -.12], [3, 2, .12], [2, 6, -.16], [6, 7, .14], [7, 8, -.12], [8, 5, .16], [0, 3, -.1]]),
    tall: join(tallMap, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i, i + 1, i % 2 ? -.14 : .14]))
  };
  scene.add(...Object.values(lines));
  const lay = name => { Object.entries(lines).forEach(([key, line]) => { line.visible = key === name; }); };

  /* ---------- Light and water for the hour and the weather ---------- */

  const rgb = h => new THREE.Color().setRGB(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const shallow = { day: rgb("#43b7ae"), night: rgb("#17536b"), grey: rgb("#7fa9a8") };
  const lamp = { day: new THREE.Color("#fff4e2"), low: new THREE.Color("#ffb27a"), grey: new THREE.Color("#e6eef5"), night: new THREE.Color("#9db8ff") };
  const makeAir = () => ({ deep: rgb("#0c5b7c"), shal: shallow.day.clone(), sun: lamp.day.clone(), power: 2.9, room: .55, night: 0, rain: 0, low: 0 });
  const air = makeAir(), goal = makeAir();
  function takeLight() {
    const sky = root.skyLight;
    if (!sky) return;
    goal.night = sky.night; goal.rain = sky.rain;
    goal.low = clamp(1 - Math.abs(sky.alt) * 2.4) * (1 - sky.cover);
    goal.deep.setRGB(...sky.sea);
    goal.shal.copy(shallow.day).lerp(shallow.grey, sky.cover * .75).lerp(shallow.night, sky.night);
    goal.sun.copy(lamp.day).lerp(lamp.low, goal.low * .8).lerp(lamp.grey, sky.cover * .7).lerp(lamp.night, sky.night);
    goal.power = mix(2.9 * (1 - sky.cover * .5), .75, sky.night); goal.room = mix(.55 + sky.cover * .12, .2, sky.night);
  }
  function settleLight(k) {
    air.deep.lerp(goal.deep, k); air.shal.lerp(goal.shal, k); air.sun.lerp(goal.sun, k);
    ["power", "room", "night", "rain", "low"].forEach(key => { air[key] = mix(air[key], goal[key], k); });
    sun.color.copy(air.sun); sun.intensity = air.power; scene.environmentIntensity = air.room; lightWindows(air.night);
    water.set.deep.value.copy(air.deep); water.set.shal.value.copy(air.shal); water.set.sun.value = 1 - air.night;
    Object.values(lines).forEach(({ set }) => { set.tone.value.copy(air.shal).lerp(water.set.foam.value, .35); set.glow.value = air.night; });
    water.set.foam.value.setScalar(1).lerp(air.shal, air.night * .55);
    water.set.rain.value = veil.set.rain.value = air.rain; shade.material.opacity = mix(.28, .2, air.night) * (1 - air.rain * .5);
  }

  /* ---------- Camera ---------- */

  let seat = "", width = 1, height = 1, tall = false, spot = null, spotAt = 0;
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    const ratio = Math.min(devicePixelRatio || 1, quality);
    if (w !== width || h !== height || ratio !== renderer.getPixelRatio()) { width = w; height = h; spot = null; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; }
    tall = w / h < .95; veil.set.wide.value = w / h;
    return true;
  }
  // The box on the page the island should sit in. Measured now and then, never on every frame.
  function room() {
    if (!spot || clock - spotAt > .5) {
      const box = spots[seat]?.getBoundingClientRect(), base = canvas.getBoundingClientRect();
      spot = box && box.width ? { x: box.left - base.left + box.width / 2, y: box.top - base.top + box.height / 2, w: box.width, h: box.height } : { x: width / 2, y: height / 2, w: width, h: height };
      spotAt = clock;
    }
    return spot;
  }
  function aim(x, y, z, distance, elevation, turn, sx = width / 2, sy = height / 2) {
    const flat = Math.cos(elevation) * distance;
    camera.position.set(x + Math.sin(turn) * flat, y + Math.sin(elevation) * distance, z + Math.cos(turn) * flat);
    camera.lookAt(x, y, z);
    camera.setViewOffset(width, height, width / 2 - sx, height / 2 - sy, width, height);
  }
  const distanceFor = (size, box) => Math.max(size * 2.25 * height / (box.w * REACH), size * (tall ? innerHeight < 620 ? 2.25 : 1.85 : 1.62) * height / (box.h * REACH));
  function light(x, z, extent) {
    sun.target.position.set(x, 0, z); sun.position.set(x - 4 - air.low * 2.5, 6.5 - air.low * 2.6, z + 4.5);
    const lens = sun.shadow.camera;
    if (lens.right !== extent) { Object.assign(lens, { left: -extent, right: extent, top: extent, bottom: -extent, near: -extent * 2, far: extent * 3 + 14 }); lens.updateProjectionMatrix(); }
    shade.position.set(x, .006, z); shade.scale.setScalar(extent * 2.2);
  }
  function shores() {
    let n = 0;
    everything().forEach(island => { const s = island.scale.x; if (island.visible) island.shores.forEach(([x, z, r, seed]) => { if (n < SHORES) water.set.shores.value[n++].set(x * s + island.position.x, z * s + island.position.z, r * s - Math.max(0, .5 - s) * 3.4, seed); }); });
    while (n < SHORES) water.set.shores.value[n++].set(999, 999, 1, 0);
  }
  const everything = () => [...Object.values(islands), ...Object.values(places)];
  const trail = wake3();
  scene.add(trail);
  const showSea = on => { water.visible = shade.visible = on; if (!on) { lay(""); everything().forEach(island => { island.visible = false; }); } };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!touch) addEventListener("pointermove", event => { pointer.tx = event.clientX / innerWidth - .5; pointer.ty = event.clientY / innerHeight - .5; }, { passive: true });

  let clock = 0, since = 0, at = null, dive = 0, landed = null; // landed: where the dive from the map left the island
  const ahead = new THREE.Vector3(), seen = new THREE.Vector3();
  // Flying a circle, seen by its own heading. `lead` pulls the circle out to sea when it is time to move on.
  function circle(x, z, rx, rz, y, spin, bank, lead = 0) {
    plane.visible = true;
    y += Math.max(0, -Math.sin(spin)) * .7; // higher behind the island, so it never seems to fly through it
    plane.position.set(x + Math.cos(spin) * rx, y, z + Math.sin(spin) * rz - lead * 2.2);
    ahead.set(x + Math.cos(spin + .1) * rx, y, z + Math.sin(spin + .1) * rz - lead * 3.6);
    plane.lookAt(ahead); plane.rotateZ(bank); plane.update(clock, false);
    // Keep it below the menu.
    camera.updateMatrixWorld(); seen.copy(plane.position).project(camera);
    const over = (tall ? 84 : 112) - (1 - seen.y) / 2 * height;
    if (over > 0) plane.position.y -= over * camera.position.distanceTo(plane.position) * REACH / height;
  }
  // Straight across the sky with the banner behind it.
  function cruise(size, x, y, z, come, drop) {
    showSea(false); veil.visible = false;
    aim(0, 0, 0, 9, 2 * rad, 0); light(0, 0, 4);
    const viewH = 9 * REACH, viewW = viewH * width / height;
    plane.visible = drop < .97; plane.scale.setScalar(size(viewW, viewH));
    plane.position.set((x + (1 - come) * 1.1 - drop * drop * .3) * viewW, (y - drop * drop * .75) * viewH + Math.sin(clock * .7) * .06, z + drop * drop * 2);
    plane.rotation.set(pointer.y * .12 + drop * .1, -Math.PI / 2 + .16 + pointer.x * .22 + Math.sin(clock * .4) * .03, Math.sin(clock * .6) * .03 - drop * .4);
    plane.update(clock, true);
  }
  const arrive = (time, length) => calm.matches ? 1 : 1 - (1 - clamp(time / length)) ** 3;

  /* ---------- Playing an island's story again ---------- */

  // Each story normally follows the scroll. The button on the water runs it from the start.
  // What the button says, how long it runs, where it starts, and what it says while running.
  const acts = {
    "threat-nexus": ["Attack the shop", 8, 0, [[0, "Open for business"], [.1, "Attackers arrive"], [.28, "The site is defaced"], [.44, "The source is blocked"], [.62, "The site is put back"], [.82, "Now a person checks it"]]],
    "data-governance": ["Cover it again", 5, 0, [[0, "Looking for personal data"], [.14, "IC number covered"], [.32, "Phone number covered"], [.5, "Address covered"], [.72, "Read again, nothing left"]]],
    cspm: ["Run the fixes", 7.5, 0, p => `${Math.round(clamp((p - .06) / .84) * 43)} of 55 fixed`],
    omniverse: ["Switch off a region", 7, .2, [[.2, "Everything is normal"], [.31, "The first region goes dark"], [.52, "The standby takes over"], [.62, "Traffic moves across"]]],
    pantalk: ["Send messages", 7, 0, [[0, "Messages arrive"], [.36, "One disappears"], [.58, "So does the next"], [.72, "The chat goes on"]]],
    smartchef: ["Add ingredients", 4, 0, [[0, "In they go"], [.74, "What will it cost?"]]],
    aegis: ["Isolate the server", 4, 0, [[0, "One server is compromised"], [.4, "Cut off from the rest"]]],
    funtechpay: ["Split the bill", 4, 0, [[0, "One bill"], [.22, "Split in two"], [.5, "Each pays their half"]]]
  };
  const button = document.createElement("button"), told = {};
  button.type = "button"; button.className = "play";
  let run = null, shown = "";
  function story(slug, natural, step) {
    let p = natural;
    if (run?.slug === slug) {
      const [, long, from = 0] = acts[slug], time = clock - run.start;
      if (time < .45) p = mix(run.at, from, ease(time / .45));
      else if (time < long + .45) p = mix(from, 1, (time - .45) / long);
      else {
        // It stays finished until the page moves on.
        if (Math.abs(natural - run.natural) > .08) run.fade += step * 1.6; else run.natural = mix(run.natural, natural, .02);
        p = mix(1, natural, ease(clamp(run.fade)));
        if (run.fade >= 1) run = null;
      }
    }
    if (slug === shown && acts[slug]) say(run?.slug === slug && clock - run.start < acts[slug][1] + 1.6 ? tell(slug, p) : acts[slug][0]);
    return told[slug] = calm.matches ? 1 : p;
  }
  const tell = (slug, p) => { const words = acts[slug][3]; return typeof words === "function" ? words(p) : words.reduce((now, [from, text]) => p >= from - .001 ? text : now, words[0][1]); };
  let said = "";
  function say(text) {
    if (text === said) return;
    said = text; button.textContent = text; button.classList.toggle("telling", text !== acts[shown]?.[0]);
  }
  function offer(slug) {
    if (slug === shown && button.parentElement === spots[seat]) return;
    shown = slug; const act = !calm.matches && acts[slug];
    button.hidden = !act; if (act) say(act[0]);
    if (spots[seat] && button.parentElement !== spots[seat]) spots[seat].append(button);
  }
  const play = () => { if (acts[shown] && !calm.matches) run = { slug: shown, start: clock, at: told[shown] ?? 0, natural: told[shown] ?? 0, fade: 0 }; };
  Object.values(spots).forEach(box => box?.addEventListener("click", play));

  /* ---------- The five views ---------- */

  function drawHero() {
    const travel = Math.max(1, $("#dive").offsetHeight - seats.hero.offsetHeight);
    dive = mix(dive, calm.matches ? 0 : clamp(scrollY / travel), .2);
    const flat = !tall && height < 520; // a phone on its side: beside the name, clear of the text
    cruise((w, h) => tall ? w / 6.5 : flat ? w / 13.5 : Math.min(w / 11.6, h / 4.4), tall ? -.335 : flat ? .08 : .045, tall ? -.2 : flat ? .17 : -.19, 0, arrive(clock - .2, 2.1), dive);
    if (tall && innerHeight < 620) plane.visible = false; // no room between the buttons and the weather
  }
  const drawContact = () => cruise((w, h) => tall ? w / 6.5 : Math.min(w / 11.6, h / 4.4), tall ? -.335 : .045, tall ? .37 : -.2, 0, arrive(since, 3), 0);

  // Islands of the voyage stand in a zigzag, each one further out to sea.
  const turns = [.2, -.16, .24, -.1, .14];
  function drawVoyage(step) {
    showSea(true); lay("row"); veil.visible = true;
    const raw = root.voyageAt();
    at ??= { ...raw };
    const pull = calm.matches ? 1 : 1 - Math.exp(-step * 7);
    at.s = mix(at.s, raw.s, Math.abs(at.s - raw.s) > 2.5 ? 1 : pull); at.open = mix(at.open, raw.open, pull);
    const s = clamp(at.s - .5, 0, main.length - 1), low = Math.min(main.length - 2, Math.floor(s)), t = calm.matches ? Math.round(s - low) : ease(clamp((s - low - .3) / .4));
    const [ax, az] = berth(low), [bx, bz] = berth(low + 1), a = islands[main[low]], b = islands[main[low + 1]], box = room();
    slugs.forEach((slug, i) => {
      const island = islands[slug];
      island.visible = i < main.length && Math.abs(i - (low + t)) < 1.6;
      if (!island.visible) return;
      [island.position.x, island.position.z] = berth(i); island.scale.setScalar(1);
      island.update(story(slug, clamp((at.s - i - .08) / (i ? .74 : .4)), step), clock);
    });
    const lift = Math.sin(t * Math.PI), fall = 1 - at.open, x = mix(ax, bx, t), z = mix(az, bz, t);
    aim(x, mix(a.eye, b.eye, t), z, mix(distanceFor(a.size, box), distanceFor(b.size, box), t) * (1 + lift * (tall ? .3 : .55) + fall * .9), (27 + fall * 26 + lift * 9 - pointer.y * 5) * rad, mix(turns[low], turns[low + 1], t) - pointer.x * .16, box.x, box.y);
    light(x, z, tall ? 5 : 6);
    offer(main[Math.round(s)]);
    lines.row.set.hush.value = tall ? 1 - clamp(lift * 1.6) : 0; lines.row.set.tall.value = height * renderer.getPixelRatio();
    // The plane circles the island you are reading about, then leads the way to the next one.
    const r = mix(a.size, b.size, t) * (tall ? .84 : .6) + .75;
    // Between two islands it comes closer, so there is always something to follow.
    plane.scale.setScalar(.34 * (1 + lift * (tall ? .8 : 1.7)));
    circle(x + (tall ? 0 : .55 - lift * 1.3), z - .3 + lift * 1.2, r * (tall ? .85 : 1), r * (tall ? .5 : .8), 2.05 + mix(above(main[low]), above(main[low + 1]), t) + Math.sin(clock * .8) * .12 + lift * .5, clock * .34, .32 * (1 - lift), lift);
    veil.set.open.value = at.open;
  }

  const above = slug => slug === "threat-nexus" ? .95 : 0; // the plane clears the shop sign

  function drawCase(step) {
    showSea(true); lay(""); veil.visible = air.rain > .01; veil.set.open.value = 1;
    const slug = root.dataset.page.slice(8), box = room(), island = islands[slug];
    everything().forEach(other => { other.visible = other === island; });
    offer(slug);
    if (!island) return;
    island.position.set(0, 0, 0); island.scale.setScalar(1);
    const inn = calm.matches || landed ? 1 : ease(clamp(since / 1.6)), glide = landed ? ease(clamp((since - .05) / 1.1)) : 1, there = distanceFor(island.size, box);
    island.update(story(slug, clamp((since - .7) / 7), step), clock);
    aim(0, island.eye, 0, landed ? mix(height / (REACH * landed.scale), there, glide) : there * (1.5 - .5 * inn), (27 + (1 - inn) * 16 - pointer.y * 6 * glide) * rad, .2 + (Math.sin(clock * .12) * .1 - pointer.x * .3) * glide,
      landed ? mix(width / 2, box.x, glide) : box.x, landed ? mix(landed.y - canvas.getBoundingClientRect().top, box.y, glide) : box.y);
    light(0, 0, 6);
    plane.scale.setScalar(.34);
    circle(.5, 0, (island.size + .75) * .8, (island.size + .75) * .8, 2.05 + above(slug) + Math.sin(clock * .8) * .1, clock * .34 + 2, .32);
    if (box.w > width * .8 || glide < 1) plane.visible = false; // on a phone it would fly behind the buttons
  }

  // The island in the header of a page that isn't a project.
  function drawTop() {
    const name = seats[seat].dataset.place, island = islands[name] || place(name), box = room();
    showSea(true); lay(""); veil.visible = air.rain > .01; veil.set.open.value = 1;
    everything().forEach(other => { other.visible = other === island; });
    const inn = calm.matches ? 1 : ease(clamp(since / 1.7));
    island.position.set(0, 0, 0); island.scale.setScalar(1); island.update(1, clock);
    aim(0, island.eye, 0, distanceFor(island.size, box) * (1.45 - .45 * inn), (25 + (1 - inn) * 18 - pointer.y * 6) * rad, .16 + Math.sin(clock * .11) * .09 - pointer.x * .3, box.x, box.y);
    light(0, 0, 6);
    if (name === "home") {
      // Tied up at the end of the jetty.
      plane.visible = true; plane.scale.setScalar(.66); plane.position.set(1.62, .27 + Math.sin(clock * 1.1) * .018, 1.72); plane.rotation.set(Math.sin(clock * .9) * .015, -1.15 + Math.sin(clock * .3) * .04, Math.sin(clock * 1.3) * .02); plane.update(clock * .12, false, true);
    } else {
      const r = name === "lost" ? tall ? 1.1 : 2.2 : island.size * .78 + .7;
      plane.scale.setScalar(name === "lost" ? .8 : .34);
      circle(name === "lost" ? 0 : .4, 0, r, r * (name === "lost" ? .7 : .8), name === "lost" ? 1 : 2.15 + Math.sin(clock * .8) * .1, clock * .34 + 2, .32);
      if (box.w > width * .8 && name !== "lost") plane.visible = false; // it would cross the words above the island
    }
  }

  // Nine islands at once. Their names are ordinary links placed on top.
  const namesIn = box => [...(box?.querySelectorAll("[data-island]") || [])], pin = new THREE.Vector3();
  const labels = namesIn(seats.chart), marks = namesIn(seats.atlas);
  function pinNames(list) {
    camera.updateMatrixWorld();
    list.forEach(label => {
      const island = islands[label.dataset.island], s = island.scale.x;
      pin.set(island.position.x, 0, island.position.z + (island.pin || island.size * 1.08) * s).project(camera);
      label.style.transform = `translate(${((pin.x + 1) / 2 * width).toFixed(1)}px,${((1 - pin.y) / 2 * height).toFixed(1)}px) translate(-50%,0)`;
    });
  }
  let over = "", drop = null;
  const orbit = { x: 0, z: 0, rx: 9, rz: 3.4, spin: 0 }, before = new THREE.Vector3(), way = new THREE.Vector3(1, 0, 0);
  // Pressing an island takes the camera down to it before its page opens.
  root.flyTo = slug => new Promise(done => {
    if (seat !== "chart" || calm.matches || !islands[slug]) { done(); return; }
    drop = { slug, start: clock, done }; seats.chart.classList.add("diving");
    setTimeout(() => done(), 1300); // in case the tab goes to sleep half way
  });
  labels.forEach(label => {
    label.addEventListener("pointerenter", () => { over = label.dataset.island; }); label.addEventListener("pointerleave", () => { over = ""; });
  });
  // A view is [x, y, z, distance, elevation, turn, screen x, screen y].
  const blend = (a, b, k) => k <= 0 ? a : k >= 1 ? b : a.map((v, i) => i === 3 ? v * (b[3] / v) ** k : mix(v, b[i], k));

  /* Flying it yourself. The map opens up, the camera drops in behind the plane, and it goes where you point. */
  const SPREAD = 1.6, chart = seats.chart, seenIslands = new Set();
  const deck = { box: $("#cockpit"), begin: $("#flyStart"), end: $("#flyEnd"), visit: $("#flyVisit"), count: $("#flyCount"), done: $("#flyDone") };
  let flight = null, opened = 0;
  const keys = new Set(), stick = { on: false, x: 0, y: 0 };
  const outside = () => [...document.querySelectorAll("body>header,body>footer,main>*,.skip-link")].filter(el => el !== chart);
  function beginFlight() {
    if (flight || seat !== "chart" || calm.matches || drop) return;
    flight = { x: plane.position.x, z: plane.position.z, dir: Math.atan2(way.x, way.z), bank: 0, speed: 2, near: "", start: clock };
    root.classList.add("flying"); deck.box.hidden = false; stick.on = false; keys.clear(); trail.reset(); over = "";
    outside().forEach(el => { el.inert = true; }); labels.forEach(label => { label.dataset.was = ""; });
    count(); deck.end.focus({ preventScroll: true });
  }
  function endFlight() {
    if (!flight) return;
    // Hand the plane back to its tour from where it is.
    flight = null; trail.visible = false; deck.box.hidden = true; over = "";
    root.classList.remove("flying"); outside().forEach(el => { el.inert = false; });
    if (chart.offsetHeight) deck.begin.focus({ preventScroll: true });
  }
  function count() {
    const n = seenIslands.size, all = n === slugs.length;
    deck.count.textContent = n ? `${n} of ${slugs.length} islands found` : "Find all nine islands";
    deck.count.hidden = all; deck.done.hidden = !all;
  }
  if (deck.begin) {
    deck.begin.addEventListener("click", beginFlight); deck.end.addEventListener("click", endFlight);
    addEventListener("keydown", event => {
      if (!flight) return;
      if (event.key === "Escape") { event.preventDefault(); endFlight(); return; }
      if (event.key.startsWith("Arrow")) { event.preventDefault(); keys.add(event.key); stick.on = false; }
    });
    addEventListener("keyup", event => keys.delete(event.key)); addEventListener("blur", () => keys.clear());
    const steer = event => { if (flight && !event.target.closest("button,a")) Object.assign(stick, { on: true, x: event.clientX, y: event.clientY }); };
    chart.addEventListener("pointerdown", steer); chart.addEventListener("pointermove", steer);
    ["pointerup", "pointercancel"].forEach(name => chart.addEventListener(name, event => { if (event.pointerType !== "mouse") stick.on = false; }));
    chart.addEventListener("pointerleave", () => { stick.on = false; });
  }
  function fly(step, map) {
    const f = flight; let turn = 0, pace = 3.4;
    if (keys.size) {
      // The arrows mean directions on the screen, not left and right of the pilot.
      const dx = (keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0), dy = (keys.has("ArrowDown") ? 1 : 0) - (keys.has("ArrowUp") ? 1 : 0);
      if (dx || dy) { turn = clamp(wrapAngle(Math.atan2(dx, dy) - f.dir) * 1.7, -1, 1); pace = 4.2; }
    }
    else if (stick.on) {
      seen.copy(plane.position).project(camera);
      const dx = stick.x - (seen.x + 1) / 2 * width, dy = (stick.y - (1 - seen.y) / 2 * height) / .74, far = Math.hypot(dx, dy) / Math.min(width, height);
      if (far > .07) { turn = clamp(wrapAngle(Math.atan2(dx, dy) - f.dir) * 1.7, -1, 1); pace = mix(2.6, 5.2, clamp(far * 1.9)); }
    }
    // The open sea ends somewhere: past the last islands the plane comes round by itself.
    const [ex, ez] = map.reduce(([x, z], [a, b]) => [Math.max(x, Math.abs(a)), Math.max(z, Math.abs(b))], [0, 0]).map(v => v * SPREAD + 5);
    if (Math.abs(f.x) > ex || Math.abs(f.z) > ez) turn = clamp(wrapAngle(Math.atan2(-f.x, -f.z) - f.dir) * 1.7, -1, 1);
    f.speed = mix(f.speed, pace, 1 - Math.exp(-step * 2)); f.bank = mix(f.bank, turn, 1 - Math.exp(-step * 5));
    f.dir += f.bank * step * 2.1; f.x += Math.sin(f.dir) * f.speed * step; f.z += Math.cos(f.dir) * f.speed * step;
    plane.scale.setScalar(tall ? .62 : .72); plane.position.set(f.x, 2.75, f.z);
    plane.lookAt(ahead.set(f.x + Math.sin(f.dir), 2.75 + Math.sin(clock * .9) * .03, f.z + Math.cos(f.dir))); plane.rotateZ(-f.bank * .62);
    plane.update(clock, seenIslands.size === slugs.length); way.set(Math.sin(f.dir), 0, Math.cos(f.dir));
    trail.visible = seenIslands.size < slugs.length; trail.follow(f.x - Math.sin(f.dir) * .7, 2.72, f.z - Math.cos(f.dir) * .7, f.dir);
    let near = "", best = 9;
    slugs.forEach(slug => { const { position, size } = islands[slug], gap = Math.hypot(position.x - f.x, position.z - .6 - f.z) - size; if (gap < best) { best = gap; near = slug; } });
    if (best > (f.near === near ? 1.3 : .75)) near = "";
    if (near !== f.near) {
      f.near = over = near; deck.visit.hidden = !near;
      if (near) { const link = labels.find(label => label.dataset.island === near); deck.visit.href = link.getAttribute("href"); deck.visit.dataset.island = near; deck.visit.textContent = `Land at ${link.textContent}`; seenIslands.add(near); link.classList.add("found"); count(); }
    }
  }
  const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

  function drawChart(step) {
    showSea(true); lay(tall ? "tall" : "wide"); veil.visible = true; veil.set.open.value = calm.matches ? 1 : clamp(since / 1.5 + .12);
    const map = tall ? tallMap : wideMap, halfW = tall ? 4.75 : 12, halfH = tall ? 13.2 : 8.7, el = 50 * rad;
    const top = flight ? 0 : parseFloat(getComputedStyle(chart).getPropertyValue("--clear")) || 0, free = height - top;
    const away = drop ? clamp((clock - drop.start - .35) / .55) : 0; // the others sink as you come down
    opened = clamp(opened + (flight ? step : -step) / 1.1); const wide = 1 + (SPREAD - 1) * ease(opened);
    const line = tall ? lines.tall : lines.wide; line.set.seen.value = 1 - away; line.scale.set(wide, 1, wide);
    everything().forEach(island => { island.visible = false; });
    slugs.forEach((slug, i) => {
      const island = islands[slug]; island.visible = true; island.position.x = map[i][0] * wide; island.position.z = map[i][1] * wide;
      island.lift = mix(island.lift, over === slug ? 1 : 0, 1 - Math.exp(-step * 9)); island.scale.setScalar((1 + island.lift * .1 * (1 - away)) * (drop && drop.slug !== slug ? Math.max(.001, 1 - ease(away)) : 1));
      island.update(calm.matches ? 1 : (clock * .09 + i * .17) % 1.25, clock);
    });
    const far = Math.max(halfW * 2 * height / (width * REACH), (halfH * 2 * Math.sin(el) + 2) * height / (free * REACH)), target = drop && islands[drop.slug];
    const k = target ? ease(clamp((clock - drop.start) / .95)) : 0;
    let view = [0, 0, tall ? 0 : 1, far, el - pointer.y * .05, -pointer.x * .07, width / 2, top + free / 2];
    if (flight) { if (!drop) fly(step, map); flight.view ??= [flight.x, 0, flight.z]; const ease3 = 1 - Math.exp(-step * 2.6), lead = [flight.x + Math.sin(flight.dir) * 1.3, 0, flight.z + Math.cos(flight.dir) * 1.1]; flight.view = flight.view.map((v, i) => mix(v, lead[i], ease3)); behind = [flight.view[0], .9, flight.view[2], Math.max(12.5 * height / (width * REACH), 11 / REACH) * (tall ? .8 : 1), 47 * rad, 0, width / 2, height / 2]; }
    if (opened > 0 && behind) view = blend(view, [...behind.slice(0, 6), width / 2, height / 2], ease(opened));
    if (target) {
      const near = distanceFor(target.size, { w: Math.min(width, 760), h: Math.min(height, innerHeight) * .8 });
      // On a phone the map is taller than the screen, so aim for the part that is showing.
      const middle = clamp(-canvas.getBoundingClientRect().top + innerHeight / 2, 0, height);
      view = blend(view, [target.position.x, target.eye, target.position.z, near, 27 * rad, .2, width / 2, middle], k);
      drop.scale = height / (near * REACH); drop.y = middle + canvas.getBoundingClientRect().top; if (k >= 1) drop.done();
    }
    aim(...view);
    const lit = ease(opened); light(mix(0, view[0], lit), mix(0, view[2], lit), tall ? opened > .5 ? 11 : 14.5 : 13);
    if (!flight || drop) {
      // The plane tours the map, and comes over to whichever island you point at.
      const call = islands[drop?.slug || over], ring = call ? [call.position.x, call.position.z, call.size + .5, call.size * .8] : [0, .6, halfW * .74, halfH * .4], pull = 1 - Math.exp(-step * 1.9);
      ["x", "z", "rx", "rz"].forEach((key, i) => { orbit[key] = mix(orbit[key], ring[i], pull); });
      orbit.spin += step * Math.min(1.1, 1.5 / Math.max(.6, orbit.rx * .9));
      plane.visible = true; plane.scale.setScalar(mix(.6, .34, k));
      before.copy(plane.position);
      const px = orbit.x + Math.cos(orbit.spin) * orbit.rx, pz = orbit.z + Math.sin(orbit.spin) * orbit.rz, join = since < .1 ? 1 : 1 - Math.exp(-step * 4);
      plane.position.set(mix(before.x, px, join), 2.6, mix(before.z, pz, join));
      ahead.copy(plane.position).sub(before); if (ahead.lengthSq() > 1e-7 && ahead.length() < 2) way.lerp(ahead.normalize(), .12);
      plane.lookAt(ahead.copy(plane.position).add(way)); plane.rotateZ(.25); plane.update(clock, false);
    }
    pinNames(labels);
  }
  let behind = null;

  /* Beside the list of skills: the islands where the skill you are reading was used come up, the rest go down. */
  const gridMap = [[-4.9, -4.9], [0, -5.2], [4.9, -4.8], [-4.7, .2], [.1, 0], [4.9, .3], [-4.9, 5], [0, 5.2], [4.8, 4.9]];
  const longMap = [[-10, -2.9], [-5, -3], [0, -2.8], [5, -3], [10, -2.9], [-7.6, 3], [-2.6, 2.9], [2.5, 3], [7.6, 2.9]]; // two rows, for a low wide panel
  const visitor = { x: 0, z: 0, r: 5.5, spin: 0 };
  function drawAtlas(step) {
    showSea(true); lay(""); veil.visible = air.rain > .01; veil.set.open.value = 1;
    const lit = root.skillAt?.() || null, pull = calm.matches ? 1 : 1 - Math.exp(-step * 6), el = 52 * rad, wide = width > innerWidth * .9, foot = wide ? 48 : 74, head = wide ? 26 : 68;
    everything().forEach(island => { island.visible = false; });
    let first = null;
    const low = width / height > 1.75, map = low ? longMap : gridMap, halfW = low ? 12.6 : 7.5, deep = low ? 5.2 : 7.6;
    // A tall panel spreads the rows out until they fill it.
    const free = height - foot - head, reach = low ? 1 : clamp((15 * free / width - 1.6) / (15.2 * Math.sin(el)), 1, 1.5);
    slugs.forEach((slug, i) => {
      const island = islands[slug], on = !lit || lit.includes(slug), big = slug === "cspm" ? .8 : 1; island.visible = true; island.position.x = map[i][0]; island.position.z = map[i][1] * reach;
      if (lit && on) first ??= island;
      island.show = mix(island.show ?? 1, !lit ? 1 : on ? 1.2 : .5, pull); island.scale.setScalar(island.show * big);
      island.update(calm.matches ? 1 : (clock * .09 + i * .17) % 1.25, clock);
    });
    marks.forEach(mark => mark.classList.toggle("on", !!lit?.includes(mark.dataset.island)));
    const halfH = deep * reach;
    aim(0, 0, .4, Math.max(halfW * 2 * height / (width * REACH), (halfH * 2 * Math.sin(el) + 1.6) * height / (free * REACH)), el - pointer.y * .05, -pointer.x * .08, width / 2, head + free / 2);
    light(0, 0, low ? 14 : 11);
    const goal2 = first ? [first.position.x, first.position.z, first.size + .3] : [0, 0, 5.6], follow = 1 - Math.exp(-step * 2.2);
    ["x", "z", "r"].forEach((key, i) => { visitor[key] = mix(visitor[key], goal2[i], follow); }); visitor.spin += step * Math.min(1.1, 2 / visitor.r);
    plane.visible = true; plane.scale.setScalar(.62); before.copy(plane.position);
    plane.position.set(visitor.x + Math.cos(visitor.spin) * visitor.r, 2.7, visitor.z + Math.sin(visitor.spin) * visitor.r * .8);
    ahead.copy(plane.position).sub(before); if (ahead.lengthSq() > 1e-7 && ahead.length() < 2) way.lerp(ahead.normalize(), .15);
    plane.lookAt(ahead.copy(plane.position).add(way)); plane.rotateZ(.25); plane.update(clock, false);
    pinNames(marks);
  }
  const views = { hero: drawHero, voyage: drawVoyage, case: drawCase, chart: drawChart, contact: drawContact, atlas: drawAtlas };
  tops.forEach((_, i) => { views[`top${i}`] = drawTop; });

  /* ---------- The loop ---------- */

  let ready = false, frame = 0, last = 0, slow = 0, lit = false;
  function wake() { if (ready && !frame && seat && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); } }
  function loop(now) {
    frame = 0;
    if (!seat || document.hidden) return;
    const gap = now - last, step = Math.min(.05, gap / 1000); last = now;
    if (!calm.matches) { clock += step; since += step; }
    pointer.x = mix(pointer.x, pointer.tx, .06); pointer.y = mix(pointer.y, pointer.ty, .06);
    if (!fit()) { frame = requestAnimationFrame(loop); return; }
    settleLight(lit && !calm.matches ? 1 - Math.exp(-step * 2.6) : 1); lit = true;
    views[seat](step);
    water.set.t.value = clock; Object.values(lines).forEach(({ set }) => { set.t.value = clock; }); veil.set.t.value = clock;
    if (water.visible) shores();
    renderer.render(scene, camera);
    if (!canvas.classList.contains("on")) canvas.classList.add("on");
    if (gap > 26 && gap < 300) { if (++slow > 40 && quality > .8) { quality *= .8; slow = 0; } } else slow = Math.max(0, slow - .5);
    if (!calm.matches) frame = requestAnimationFrame(loop);
  }

  // The canvas goes to whichever place is on screen.
  const inView = new Map();
  const watcher = new IntersectionObserver(entries => {
    entries.forEach(entry => { inView.set(entry.target, entry.isIntersecting ? entry.intersectionRect.height : 0); });
    const [name, box] = Object.entries(seats).filter(([, el]) => inView.get(el) > 0).sort((a, b) => inView.get(b[1]) - inView.get(a[1]))[0] || ["", null];
    if (name === seat) { if (name) wake(); return; }
    seat = name;
    if (!name) return;
    landed = name === "case" && drop ? { scale: drop.scale, y: drop.y } : null; drop = null; seats.chart?.classList.remove("diving");
    if (!landed) canvas.classList.remove("on");
    const copy = { hero: ".dive-copy", contact: ".wrap" }[name];
    copy ? box.insertBefore(canvas, box.querySelector(copy)) : box.prepend(canvas);
    since = 0; width = 0; at = null; trail.visible = false; over = ""; opened = 0; spot = null; lit = false; run = null; shown = "-";
    wake();
  }, { threshold: [0, .05, .2, .4, .6, .8, 1] });
  Object.values(seats).forEach(box => box && watcher.observe(box));
  addEventListener("portfolio:route", () => { endFlight(); since = 0; spot = null; run = null; if (seat === "case") landed = null; wake(); });
  addEventListener("portfolio:sky", () => { takeLight(); wake(); });
  document.addEventListener("visibilitychange", wake);
  addEventListener("resize", () => { spot = null; wake(); });
  addEventListener("scroll", () => { if (calm.matches) wake(); }, { passive: true });
  canvas.addEventListener("webglcontextlost", event => { event.preventDefault(); seat = ""; root.classList.remove("three"); });
  root.classList.add("three");
  takeLight();

  // Prepare every island before the first frame, so none of them stalls the scroll when it first appears.
  slugs.forEach(slug => { islands[slug].update(.5, 0); });
  plane.update(0, true); settleLight(1); aim(0, 0, 0, 20, .5, 0); light(0, 0, 12);
  renderer.compileAsync(scene, camera).catch(() => {}).then(() => {
    renderer.setSize(64, 64, false); renderer.render(scene, camera);
    width = 0; ready = true; wake();
  });
}

try { start(); } catch (error) { console.warn("3D is off:", error); root.classList.add("flat"); dispatchEvent(new Event("portfolio:flat")); }
