/* The cable that joins the islands. */
import * as THREE from "three";

/* A cable on the sea bed, with signals running through it. `links` are pairs of [x, z] points and how far the line bows. */
export function cable(links, width = .05) {
  const uniforms = { t: { value: 0 }, tone: { value: new THREE.Color("#ffffff") }, glow: { value: 0 }, hush: { value: 0 }, seen: { value: 1 }, tall: { value: 1 } };
  const at = [], uv = [], index = [], STEPS = 90;
  links.forEach(([[ax, az], [bx, bz], bow], n) => {
    const dx = bx - ax, dz = bz - az, long = Math.hypot(dx, dz), curve = new THREE.CubicBezierCurve(
      new THREE.Vector2(ax, az), new THREE.Vector2(ax + dx * .3 - dz * bow, az + dz * .3 + dx * bow),
      new THREE.Vector2(ax + dx * .7 + dz * bow * .7, az + dz * .7 - dx * bow * .7), new THREE.Vector2(bx, bz));
    for (let i = 0; i <= STEPS; i++) {
      const k = i / STEPS, p = curve.getPoint(k), q = curve.getTangent(k), base = at.length / 3;
      [-1, 1].forEach(side => { at.push(p.x - q.y * side * width * 2.4, 0, p.y + q.x * side * width * 2.4); uv.push(side, k * long + n * 3.7); });
      if (i < STEPS) index.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geometry.setIndex(index);
  const line = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `precision highp float;varying vec2 v;uniform float t,glow,hush,tall,seen;uniform vec3 tone;
    void main(){
      float d=abs(v.x+sin(v.y*3.1+t*.7)*.1),core=smoothstep(.34,.2,d);
      // One signal every four units, with a short tail behind it.
      float k=fract((v.y-t*1.5)/4.),tail=smoothstep(.72,1.,k),head=smoothstep(.95,.985,k)*step(k,.999);
      float a=core*(.42+tail*.55)+smoothstep(1.,0.,d)*head*(.7+glow*.3)+smoothstep(1.,.1,d)*tail*glow*.35;
      a*=seen;a*=1.-hush*smoothstep(.5,.4,gl_FragCoord.y/tall); // out of the way of the words on a phone
      gl_FragColor=vec4(mix(tone,vec3(1.),max(tail,head)),min(a,1.));
    }` }));
  line.position.y = .014; line.frustumCulled = false; line.renderOrder = 1; line.set = uniforms;
  return line;
}
