/* The sky: at the top of the home page, and again behind the contact section of every page.
   Takes the cloud photograph, keeps it moving, and relights it for the
   visitor's local time and weather. Without WebGL the plain photo stays. */
(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const dive = $("#dive"), view = $(".dive-view"), photo = $(".dive-photo"), canvas = $("#sky");
  if (!dive || !canvas) return;
  const ground = $("#contact"), hosts = [view, ground];
  let host = view; // where the one canvas currently sits
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  /* ---------- What the sky should look like ---------- */

  // zenith, horizon, cloud shadow, cloud middle, cloud light, share of the untouched photo
  const looks = {
    night: ["#081027", "#27395f", "#0a1124", "#26375a", "#8b9fc9", 0],
    predawn: ["#1d2c58", "#c07a72", "#1e2445", "#54507a", "#c99aa4", 0],
    sunrise: ["#6f97c9", "#ffd09a", "#7f7fa3", "#dda9a2", "#ffe9cc", .12],
    day: ["#3f86c6", "#e6edf0", "#7e93ad", "#c3cfdb", "#ffffff", 1],
    golden: ["#456098", "#f7a35c", "#4d4a74", "#b9706f", "#ffc791", 0],
    dusk: ["#1c2852", "#cf6350", "#1f2142", "#5f4568", "#cf8480", 0]
  };
  Object.keys(looks).forEach(key => { looks[key] = looks[key].map(v => typeof v === "string" ? hex(v) : v); });

  const skies = {
    clear: { cover: 0, rain: 0, storm: 0, snow: 0, fog: 0 },
    cloudy: { cover: .62, rain: 0, storm: 0, snow: 0, fog: 0 },
    rain: { cover: .9, rain: .65, storm: 0, snow: 0, fog: 0 },
    storm: { cover: 1, rain: 1, storm: 1, snow: 0, fog: 0 }
  };

  function lookAt(minute, sunrise, sunset) {
    const keys = [[sunrise - 85, "night"], [sunrise - 25, "predawn"], [sunrise + 15, "sunrise"], [sunrise + 110, "day"], [sunset - 110, "day"], [sunset - 20, "golden"], [sunset + 22, "dusk"], [sunset + 80, "night"]];
    if (minute <= keys[0][0] || minute >= keys[7][0]) return looks.night;
    const next = keys.findIndex(key => key[0] > minute), [a, from] = keys[next - 1], [b, to] = keys[next];
    const t = (minute - a) / (b - a);
    return looks[from].map((v, i) => Array.isArray(v) ? v.map((c, j) => mix(c, looks[to][i][j], t)) : mix(v, looks[to][i], t));
  }

  /* ---------- Live state ---------- */

  const now = new Date();
  const live = { sunrise: 420, sunset: 1140, offset: -now.getTimezoneOffset(), sky: null, place: "", temp: null, text: "", wind: 6 };
  const pick = { minute: null, sky: null };
  const placeMinute = () => { const d = new Date(Date.now() + live.offset * 60000); return d.getUTCHours() * 60 + d.getUTCMinutes(); };

  function wanted() {
    const minute = pick.minute ?? placeMinute();
    const weather = pick.sky ? skies[pick.sky] : live.sky || skies.clear;
    const look = lookAt(minute, live.sunrise, live.sunset);
    const noon = (live.sunrise + live.sunset) / 2, half = (live.sunset - live.sunrise) / 2;
    const alt = Math.cos(clamp((minute - noon) / (half * 2), -1, 1) * Math.PI); // 1 at noon, 0 at sunrise and sunset
    const night = Math.max(1 - ease(live.sunrise - 70, live.sunrise, minute), ease(live.sunset + 5, live.sunset + 75, minute));
    // Cloud cover pulls every colour towards a grey with the same brightness.
    const gloom = weather.cover * (.78 + weather.rain * .14);
    const dim = 1 - weather.rain * .1 - weather.storm * .2;
    const colours = look.slice(0, 5).map((c, i) => {
      const l = c[0] * .3 + c[1] * .55 + c[2] * .15;
      const flat = i === 0 ? mix(l, .62 * (1 - night) + .1 * night, .55) : i === 4 ? l * .9 : l;
      const grey = [flat * .94, flat * 1.0, flat * 1.08];
      return c.map((v, j) => mix(v, grey[j], gloom) * dim);
    });
    return [...colours.flat(), look[5] * (1 - weather.cover * .95), night, alt, weather.cover, weather.rain, weather.storm, weather.snow, weather.fog, clamp(live.wind / 30, .15, 1)];
  }

  let state = wanted(), dark = null;

  // Dark or light lettering, decided from the colours that sit behind it.
  let plain = false;
  function setLettering() {
    if (plain) return;
    const s = wanted(), lin = v => v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    const lum = i => .2126 * lin(s[i]) + .7152 * lin(s[i + 1]) + .0722 * lin(s[i + 2]);
    const level = Math.min(lum(0) * .3 + lum(3) * .4 + lum(9) * .3, .9);
    const next = level < (dark ? .2 : .18);
    if (next !== dark) { dark = next; dive.dataset.sky = dark ? "dark" : "light"; root.dataset.sky = dark ? "dark" : "light"; }
  }

  /* ---------- Drawing ---------- */

  const vertex = "attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
  const fragment = `
precision highp float;
varying vec2 p;
uniform sampler2D img;
uniform vec2 size,ptr,ptrv;
uniform vec3 zen,hor,shd,mid,lit;
uniform float under,t,photo,night,alt,cover,rain,storm,snow,fog,wind,push,flash,flashx,moon,scrim,drk;
const float H=.392;
float h1(vec2 v){v=fract(v*vec2(123.34,345.45));v+=dot(v,v+34.345);return fract(v.x*v.y);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 tex(vec2 u){return texture2D(img,clamp(u,.002,.998)).rgb;}
void main(){
  float A=size.x/size.y,I=1672./941.;
  vec2 asp=vec2(A,1.);
  // Under the clouds the picture turns over: cloud ceiling above, horizon and open sky below.
  vec2 q=vec2(p.x,mix(p.y,1.-p.y,under));
  vec2 sc=A>I?vec2(1.,I/A):vec2(A/I,1.);
  float low=smoothstep(.45,.05,abs(alt))*(1.-cover);
  float px=A<1.?mix(.22,.015,low):.38;
  vec2 u=(1.-sc)*vec2(px,.6)+q*sc;
  u=(u-.5)*.965+.5;
  // Pointer parts the clouds.
  vec2 d=(p-ptr)*asp;
  float f=exp(-dot(d,d)*16.)*push;
  u-=(d*.16+ptrv*.5)*vec2(1.,1.-2.*under)*f/asp*sc;
  // Nearer clouds slide past faster, as if the camera is flying forward.
  float below=smoothstep(H-.03,1.,u.y);
  vec2 vel=(u-vec2(.52,H))*vec2(.2,.27)*(.25+below)*step(H,u.y)+vec2(.035+.07*wind,0.)*(.35+below*.4);
  vec2 bil=vec2(ns(u*7.+t*.05),ns(u*7.+9.-t*.045))-.5;
  vec2 bil2=vec2(ns(u*19.-t*.09),ns(u*19.+4.+t*.08))-.5;
  u+=(bil*.016+bil2*.005)*(.3+below);
  float ph=t/16.+ns(u*2.3)*.55;
  float a=fract(ph),b=fract(ph+.5),w=abs(1.-2.*a);
  vec3 s=mix(tex(u-vel*(a-.5)),tex(u-vel*(b-.5)),w);
  float L=dot(s,vec3(.3,.55,.15));
  // Photo to parts: open sky above, cloud everywhere it isn't blue.
  float up=1.-smoothstep(H-.015,H+.02,u.y);
  float wisp=smoothstep(.42,.95,s.r/max(s.b,.01))*smoothstep(H-.01,H-.2,u.y);
  vec3 sky=mix(hor,zen,smoothstep(H,-.05,u.y));
  vec3 skyc=mix(sky,mix(sky,mix(mid,lit,.55),.75),wisp);
  // Heavy cover closes the open sky with a slow grey ceiling.
  float ceil_=ns(vec2(u.x*3.+t*.012,u.y*9.))*.6+ns(vec2(u.x*8.-t*.02,u.y*22.))*.4;
  skyc=mix(skyc,mix(mix(shd,mid,.55),mix(mid,lit,.35),ceil_),cover*.8);
  float k=smoothstep(.36,.97,L);
  vec3 cl=k<.5?mix(shd,mid,k*2.):mix(mid,lit,k*2.-1.);
  cl=mix(cl,hor,exp(-max(u.y-H,0.)*13.)*.62);
  vec3 c=mix(cl,skyc,up);
  c=mix(c,s,photo);
  // Sun near the horizon.
  vec2 sp=vec2(A<1.?.075:.055,H-.012-max(alt,0.)*.42);
  vec2 sd=(u-sp)*vec2(I,1.);
  float r2=length(sd),sun=low*(1.-night*.85)*smoothstep(-.3,-.02,alt);
  vec3 warm=mix(vec3(1.,.55,.25),vec3(1.,.86,.62),smoothstep(0.,.25,alt));
  c+=warm*sun*(exp(-r2*5.5)*.55+exp(-r2*22.)*.7);
  c+=(1.-c)*vec3(1.,.93,.78)*sun*smoothstep(-.05,.06,alt)*smoothstep(.03,.024,r2)*up;
  // Hot, clear middle of the day.
  c+=vec3(1.,.9,.7)*smoothstep(.75,1.,alt)*(1.-cover)*(1.-night)*exp(-length((p-vec2(.0,-.12))*asp)*2.4)*.3*(1.-under);
  // Moon and stars.
  float open_=night*(1.-cover)*(1.-wisp*.75)*up;
  vec2 g=q*asp*size.y/9.,gi=floor(g),gf=fract(g)-.5;
  float hh=h1(gi);
  vec2 so=vec2(h1(gi+3.1),h1(gi+7.7))-.5;
  float tw=.65+.35*sin(t*(.6+hh*2.)+hh*60.);
  c+=vec3(.86,.92,1.)*step(.955,hh)*smoothstep(.16,.0,length(gf-so*.6))*tw*open_*smoothstep(H,.1,u.y)*(.35+fract(hh*91.)*.65);
  vec2 mp=A<1.?vec2(.82,.112):vec2(.8,.24);
  mp=mix(mp,A<1.?vec2(.87,.09):vec2(.86,.2),under);
  float mr=A<1.?.027:.042;
  vec2 m=(q-mp)*asp/mr;
  float md=length(m),ma=night*(1.-cover);
  if(md<1.){vec3 nn=vec3(m,sqrt(1.-md*md));float an=moon*6.28318;float li=smoothstep(-.12,.1,dot(nn,vec3(sin(an),0.,-cos(an))));
    vec3 mc=vec3(.95,.95,.9)*(.86+.14*ns(m*2.6+5.));c=mix(c,max(c,mc*(li*.96+.04)),ma*ma*smoothstep(1.,.95,md));}
  float full=.5-.5*cos(moon*6.28318);
  c+=vec3(.55,.66,.9)*ma*ma*full*exp(-max(md-1.,0.)*.42)*.3*smoothstep(.9,1.02,md);
  // Lightning lights the clouds from inside.
  c+=vec3(.72,.78,1.)*flash*(exp(-abs(p.x-flashx)*4.)*.6+.12)*(.4+k);
  c=mix(c,mix(hor,mid,.5),fog*.6);
  // Rain and snow fall in front of everything.
  if(rain+snow>.005)for(int i=0;i<3;i++){
    float n=float(i),z=1.+n*.75;
    vec2 v=p*asp;v.x+=v.y*(.09+wind*.2);
    v=v*vec2(58.,4.6)*z;v.y-=t*(7.6-n*.8)*(.8+rain*.4);
    float col=floor(v.x);v.y+=h1(vec2(col,n))*9.;
    float id=h1(vec2(col,floor(v.y))+n*17.),fx=abs(fract(v.x)-.5),fy=fract(v.y);
    c+=mix(vec3(.62,.68,.76),lit,.5)*step(1.-rain*.5,id)*smoothstep(.06*z,.0,fx)*smoothstep(.25,.7,fy)*smoothstep(1.,.88,fy)*(.27-n*.05)*step(.01,rain);
    vec2 e=p*asp*(9.+n*6.);e.y-=t*(.55-n*.08);e.x+=sin(t*.5+floor(e.y)+n)*.25;
    vec2 ei=floor(e),ef=fract(e)-.5;
    c+=snow*step(.55,h1(ei+n*5.))*smoothstep(.11,.03,length(ef-(vec2(h1(ei+1.),h1(ei+2.))-.5)*.6))*.75;
  }
  // Keep the lettering readable.
  float area=(1.-smoothstep(.56,.88,p.y))*(A<1.?1.:1.-smoothstep(.45,.85,p.x)*.75);
  area=max(area,(1.-smoothstep(.05,.24,p.y))*(1.-drk)*1.2*(1.-under));
  area=mix(area,A<1.?1.:1.-smoothstep(.5,.95,p.x)*.75,under);
  c=mix(c,mix(vec3(1.),zen*.55,drk),area*scrim);
  c+=(h1(p*size+fract(t))-.5)/170.;
  gl_FragColor=vec4(c,1.);
}`;

  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  const place = {};
  let ready = false, drawn = false;

  function setup() {
    const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("sky: link failed");
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    for (let i = 0, n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name } = gl.getActiveUniform(program, i); place[name] = gl.getUniformLocation(program, name); }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    ready = true;
  }

  const touch = matchMedia("(pointer: coarse)").matches;
  let quality = touch ? 1.1 : 1;
  function fit() {
    const scale = Math.min(devicePixelRatio || 1, quality), w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  }

  const pointer = { x: .7, y: .6, tx: .7, ty: .6, vx: 0, vy: 0, push: 0, seen: 0 };
  hosts.forEach(box => box.addEventListener("pointermove", event => track(event, box), { passive: true }));
  function track(event, place) {
    if (place !== host) return;
    const box = place.getBoundingClientRect();
    pointer.tx = (event.clientX - box.left) / box.width; pointer.ty = (event.clientY - box.top) / box.height; pointer.seen = performance.now();
  }

  // Age of the moon as a share of its cycle: 0 new, .5 full.
  const moonPhase = () => { const days = (Date.now() / 86400000 - 10962.76) / 29.530588; return days - Math.floor(days); };

  let clock = 40, last = 0, flash = 0, flashX = .5, nextFlash = 3, slow = 0, edgeAt = -1e9;
  function draw(time) {
    const step = Math.min(.1, (time - last) / 1000 || 0);
    const still = calm.matches || paused;
    if (!still) clock += step;
    const goal = wanted(), pull = !drawn || calm.matches ? 1 : 1 - Math.exp(-step * 2.6);
    let moving = false;
    state = state.map((v, i) => { const n = mix(v, goal[i], pull); if (Math.abs(goal[i] - n) > .002) moving = true; return n; });

    pointer.vx = mix(pointer.vx, (pointer.tx - pointer.x) * .5, .2); pointer.vy = mix(pointer.vy, (pointer.ty - pointer.y) * .5, .2);
    pointer.x = mix(pointer.x, pointer.tx, .09); pointer.y = mix(pointer.y, pointer.ty, .09);
    pointer.push = mix(pointer.push, !still && time - pointer.seen < 1400 && pointer.seen ? 1 : 0, .05);

    // One soft flash every several seconds, never a strobe.
    if (state[20] > .5 && !still) { nextFlash -= step; if (nextFlash < 0) { flash = 1; flashX = Math.random(); nextFlash = 6 + Math.random() * 7; } }
    flash *= Math.exp(-step * 3.4);

    fit();
    const three = (name, i) => gl.uniform3f(place[name], state[i], state[i + 1], state[i + 2]), one = (name, v) => gl.uniform1f(place[name], v);
    three("zen", 0); three("hor", 3); three("shd", 6); three("mid", 9); three("lit", 12);
    ["photo", "night", "alt", "cover", "rain", "storm", "snow", "fog", "wind"].forEach((name, i) => one(name, state[15 + i]));
    gl.uniform2f(place.size, canvas.width, canvas.height);
    gl.uniform2f(place.ptr, pointer.x, pointer.y); gl.uniform2f(place.ptrv, pointer.vx, pointer.vy);
    one("under", host === ground ? 1 : 0);
    one("t", clock); one("push", pointer.push);
    one("flash", flash); one("flashx", flashX); one("moon", moonPhase());
    drkNow = !drawn ? +dark : mix(drkNow, +dark, pull * 1.4 > 1 ? 1 : pull * 1.4);
    one("drk", drkNow); one("scrim", drkNow * (.52 + .22 * (1 - clamp(Math.abs(state[17]) * 2.2))) + (1 - drkNow) * .46);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Reading a pixel back stalls the GPU, so never do it during a swipe.
    if (time - edgeAt > (moving ? 900 : 6000) && !scrolling(time)) { edgeAt = time; paintEdges(); }
    if (!drawn) { drawn = true; host.classList.add("live"); view.classList.remove("wait"); }
    return moving;
  }
  let drkNow = 0;

  // Measured once per resize: the iPhone toolbar changes innerHeight in the middle of a swipe.
  let travel = 1, scrolledAt = -1e9;
  const measure = () => { travel = Math.max(1, dive.offsetHeight - view.offsetHeight); };
  const scrolling = time => time - scrolledAt < 160;

  // Safari on iPhone colours the strip behind the clock with the page background,
  // so the background follows the top row of the sky.
  // Its toolbar takes the colour of the box behind it, so that box follows the bottom row.
  const edge = new Uint8Array(4), foot = [0, 0, 0];
  function paintEdges() {
    if (root.dataset.page !== "landing" || host !== view) return;
    gl.readPixels(canvas.width >> 1, canvas.height - 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, edge);
    foot.fill(0);
    const low = Math.round(canvas.height * .06), probe = new Uint8Array(4);
    for (let i = 1; i < 8; i++) { gl.readPixels(canvas.width * i >> 3, low, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, probe); foot.forEach((v, c) => { foot[c] = v + probe[c] / 7; }); }
    view.style.backgroundColor = `rgb(${foot.map(Math.round)})`;
    setEdge(scrollY > travel * .62 ? "" : `rgb(${edge[0]},${edge[1]},${edge[2]})`);
  }
  const themeMeta = $('meta[name="theme-color"]');
  let edgeNow = null;
  function setEdge(colour) {
    if (colour === edgeNow) return;
    edgeNow = colour;
    document.body.style.backgroundColor = colour;
    themeMeta?.setAttribute("content", colour || root.style.getPropertyValue("--bar") || "#ffffff");
  }

  // Phones that drop frames during a swipe hold the sky still until the finger rests.
  let tick = 0, beat = 16, hold = false;
  let frame = 0, onScreen = false, paused = false, lost = false;
  function loop(time) {
    frame = 0;
    if (!ready || lost || !onScreen || document.hidden) return;
    if (tick && time - tick < 200 && scrolling(time)) { beat = mix(beat, time - tick, .12); if (touch && beat > 24) hold = true; }
    tick = time;
    if (hold && scrolling(time)) { last = time - 33; frame = requestAnimationFrame(loop); return; }
    if (time - last < 30) { frame = requestAnimationFrame(loop); return; } // about 30 frames a second is enough for clouds
    const gap = time - last;
    const moving = draw(time);
    last = time;
    // Drop resolution on devices that can't keep up.
    if (gap > 55 && gap < 400) { if (++slow > 15 && quality > .6) { quality *= .75; slow = 0; } } else slow = Math.max(0, slow - 1);
    if (!(calm.matches || paused) || moving) frame = requestAnimationFrame(loop);
  }
  const wake = () => { if (!frame && ready) { last = performance.now() - 33; frame = requestAnimationFrame(loop); } };

  // One canvas serves both places; it moves while neither is in sight.
  const seen = new Map(hosts.map(box => [box, false]));
  const watcher = new IntersectionObserver(entries => {
    entries.forEach(entry => seen.set(entry.target, entry.isIntersecting));
    if (!seen.get(view) && root.dataset.page !== "landing") setEdge("");
    const next = hosts.find(box => seen.get(box));
    onScreen = Boolean(next);
    if (next && ready && next !== host) {
      host.classList.remove("live");
      if (host === view) view.classList.add("wait");
      next === view ? photo.after(canvas) : ground.prepend(canvas);
      host = next; drawn = false; slow = 0;
    }
    if (onScreen) wake();
  }, { rootMargin: "20% 0px" });
  hosts.forEach(box => watcher.observe(box));
  document.addEventListener("visibilitychange", wake);
  measure();
  addEventListener("resize", () => { measure(); wake(); });
  addEventListener("scroll", () => { if (onScreen) wake(); scrolledAt = performance.now(); view.classList.toggle("away", scrollY > travel * .3); if (ready) { if (scrollY > travel * .62) setEdge(""); } }, { passive: true });
  addEventListener("portfolio:route", () => { measure(); if (root.dataset.page !== "landing") setEdge(""); });
  canvas.addEventListener("webglcontextlost", event => { event.preventDefault(); lost = true; drawn = false; host.classList.remove("live"); });
  canvas.addEventListener("webglcontextrestored", () => { lost = false; setup(); wake(); });

  /* ---------- Weather ---------- */

  const describe = code => {
    if (code >= 95) return ["storm", "Thunderstorm"];
    if ([71, 73, 75, 77, 85, 86].includes(code)) return ["snow", "Snowing"];
    if (code >= 80) return ["rain", code === 82 ? "Pouring" : "Showers"];
    if (code >= 61) return ["rain", code === 65 ? "Pouring" : "Raining"];
    if (code >= 51) return ["drizzle", "Drizzling"];
    if (code >= 45) return ["fog", "Foggy"];
    if (code === 3) return ["cloudy", "Cloudy"];
    if (code === 2) return ["partly", "Partly cloudy"];
    return ["clear", "Clear"];
  };
  const minutes = iso => { const [h, m] = iso.slice(11, 16).split(":").map(Number); return h * 60 + m; };
  const getJSON = async url => { const response = await fetch(url, { signal: AbortSignal.timeout?.(6000), referrerPolicy: "no-referrer" }); if (!response.ok) throw new Error(response.status); return response.json(); };

  function useWeather(data, name) {
    const [kind, words] = describe(data.current.weather_code), cloud = data.current.cloud_cover / 100;
    live.sky = {
      clear: { cover: cloud * .25, rain: 0, storm: 0, snow: 0, fog: 0 }, partly: { cover: .3, rain: 0, storm: 0, snow: 0, fog: 0 }, cloudy: skies.cloudy,
      drizzle: { cover: .8, rain: .3, storm: 0, snow: 0, fog: 0 }, rain: { cover: .9, rain: [65, 82].includes(data.current.weather_code) ? .95 : .65, storm: 0, snow: 0, fog: 0 },
      storm: skies.storm, snow: { cover: .85, rain: 0, storm: 0, snow: 1, fog: .15 }, fog: { cover: .7, rain: 0, storm: 0, snow: 0, fog: 1 }
    }[kind];
    live.text = kind === "clear" && data.current.temperature_2m >= 32 ? "Hot and clear" : words;
    live.temp = Math.round(data.current.temperature_2m);
    live.wind = data.current.wind_speed_10m;
    live.offset = data.utc_offset_seconds / 60;
    // Near the poles some days have no sunrise; keep the defaults then.
    if (data.daily?.sunrise?.[0] && minutes(data.daily.sunset[0]) > minutes(data.daily.sunrise[0])) { live.sunrise = minutes(data.daily.sunrise[0]); live.sunset = minutes(data.daily.sunset[0]); }
    live.place = name;
    refresh();
  }
  const forecast = (lat, lon) => getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m&daily=sunrise,sunset&timezone=auto&forecast_days=1`);

  // The time zone names a nearby city, which is close enough and needs no permission.
  async function weatherFromTimeZone() {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "", key = "irfan-sky";
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || "null");
      if (saved && saved.zone === zone && Date.now() - saved.at < 900000) { useWeather(saved.data, saved.city); return; }
    } catch (_) {}
    if (!zone.includes("/") || zone.startsWith("Etc/")) return;
    try {
      const city = zone.split("/").pop().replace(/_/g, " ");
      const { results = [] } = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&format=json`);
      const match = results.find(result => result.timezone === zone);
      if (!match) return;
      const data = await forecast(match.latitude, match.longitude);
      useWeather(data, match.name);
      try { sessionStorage.setItem(key, JSON.stringify({ zone, city: match.name, at: Date.now(), data })); } catch (_) {}
    } catch (_) { /* The sky still follows the clock. */ }
  }

  /* ---------- Controls ---------- */

  const line = $("#skyLine"), toggle = $("#skyToggle"), panel = $("#skyPanel"), range = $("#skyTime"), readout = $("#skyClock"), reset = $("#skyReset"), pause = $("#skyPause"), locate = $("#skyLocate"), note = $("#skyNote");
  const clockText = minute => { const h = Math.floor(minute / 60) % 24, m = Math.floor(minute % 60); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
  const partOfDay = minute => minute < live.sunrise - 60 || minute > live.sunset + 60 ? "Night" : minute < live.sunrise + 60 ? "Sunrise" : minute < 720 ? "Morning" : minute < live.sunset - 60 ? "Afternoon" : "Sunset";

  // The rest of the site takes its sea colour from here. Always dark enough for white text.
  const waters = { day: hex("#0c5b7c"), low: hex("#285476"), grey: hex("#355766"), night: hex("#071d35") };
  function publish(sky) {
    const night = sky[16], alt = sky[17], cover = sky[18], low = clamp(1 - Math.abs(alt) * 2.4);
    const sea = waters.day.map((v, i) => mix(mix(mix(v, waters.low[i], low), waters.grey[i], cover * .8), waters.night[i], night));
    root.skyLight = { lit: sky.slice(12, 15), night, alt, cover, rain: sky[19], sea };
    root.style.setProperty("--sea", `#${sea.map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`);
  }
  function refresh() {
    setLettering();
    const sky = wanted(); publish(sky); dispatchEvent(new Event("portfolio:sky"));
    const minute = pick.minute ?? placeMinute(), custom = pick.minute !== null || pick.sky !== null;
    if (custom) line.textContent = `${partOfDay(minute)}, ${clockText(minute)} (not live)`;
    else if (live.place) line.textContent = `${live.text}, ${live.temp}°C in ${live.place}`;
    else line.textContent = `${partOfDay(minute)}, ${clockText(minute)}`;
    range.value = minute; readout.textContent = clockText(minute);
    range.setAttribute("aria-valuetext", `${clockText(minute)}, ${partOfDay(minute)}`);
    document.querySelectorAll("[name=skyWeather]").forEach(input => { input.checked = input.value === (pick.sky || "live"); });
    reset.hidden = !custom;
    wake();
  }
  toggle.addEventListener("click", () => { const open = panel.hidden; panel.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); toggle.textContent = open ? "Close" : "Change sky"; });
  panel.addEventListener("keydown", event => { if (event.key === "Escape") { toggle.click(); toggle.focus(); } });
  range.addEventListener("input", () => { pick.minute = Number(range.value); refresh(); });
  panel.addEventListener("change", event => { if (event.target.name === "skyWeather") { pick.sky = event.target.value === "live" ? null : event.target.value; refresh(); } });
  reset.addEventListener("click", () => { pick.minute = pick.sky = null; refresh(); range.focus(); });
  pause.addEventListener("click", () => { paused = !paused; pause.textContent = paused ? "Play" : "Pause"; wake(); });
  locate.addEventListener("click", () => {
    if (!navigator.geolocation) { note.textContent = "This browser can’t share a location."; return; }
    note.textContent = "Finding you…";
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try { useWeather(await forecast(coords.latitude, coords.longitude), "your area"); pick.minute = pick.sky = null; refresh(); note.textContent = "Showing the weather where you are."; }
      catch (_) { note.textContent = "The weather service didn’t answer. Try again in a minute."; }
    }, error => { note.textContent = error.code === 1 ? "Location is blocked, so this uses your time zone’s city." : "Couldn’t find your location. Try again."; }, { maximumAge: 600000, timeout: 12000 });
  });
  if (calm.matches) pause.hidden = true;

  refresh();
  weatherFromTimeZone();
  setInterval(() => { if (!document.hidden && pick.minute === null) refresh(); }, 60000);

  if (gl) {
    // Hold the daytime photo back so a night visit doesn't open with a flash of noon.
    view.classList.add("wait");
    view.style.backgroundColor = `rgb(${state.slice(3, 6).map(v => Math.round(v * 255))})`;
    const start = () => { try { setup(); hosts.forEach(box => { watcher.unobserve(box); watcher.observe(box); }); } catch (error) { console.warn(error); fallback(); } };
    if (photo.complete && photo.naturalWidth) start(); else photo.addEventListener("load", start, { once: true });
  } else fallback();
  // The still photo is always daytime, so the lettering has to match it.
  function fallback() { ready = false; plain = true; view.classList.remove("wait"); canvas.remove(); $(".sky-bar").hidden = true; dive.dataset.sky = root.dataset.sky = "light"; setEdge("#b9cde5"); }
})();
