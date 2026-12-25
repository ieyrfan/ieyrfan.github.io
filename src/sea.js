/* The sea around the islands, and the cloud you drop through to reach it. */
import * as THREE from "three";

const noise = `
float h1(vec2 v){v=fract(v*vec2(123.34,345.45));v+=dot(v,v+34.345);return fract(v.x*v.y);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 v){return ns(v)*.52+ns(v*2.03+7.1)*.27+ns(v*4.1+3.7)*.14+ns(v*8.3+1.3)*.07;}`;

export const SHORES = 11;
export function sea() {
  const uniforms = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, foam: { value: new THREE.Color("#ffffff") }, sun: { value: 1 }, rain: { value: 0 }, shores: { value: Array.from({ length: SHORES }, () => new THREE.Vector4(999, 999, 1, 0)) } };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms,
    vertexShader: "varying vec2 w;void main(){vec4 m=modelMatrix*vec4(position,1.);w=m.xz;gl_Position=projectionMatrix*viewMatrix*m;}",
    fragmentShader: `precision highp float;varying vec2 w;uniform float t,sun,rain;uniform vec3 deep,shal,foam;uniform vec4 shores[${SHORES}];${noise}
    float shore(vec2 p){float best=9.;for(int i=0;i<${SHORES};i++){vec4 s=shores[i];vec2 d=p-s.xy;float l=length(d);if(l<s.z*1.3+4.){float a=atan(-d.y,d.x);best=min(best,l-s.z*(1.+.09*sin(2.*a+s.w)+.055*sin(3.*a+s.w*2.3)+.025*sin(5.*a+s.w*4.1)));}}return best;}
    void main(){
      float wob=ns(w*2.2+t*.25)-.5,d=shore(w)+wob*.09;
      float near=smoothstep(1.5,.0,d);
      vec3 c=mix(deep,shal,near*near*.9);
      float swell=ns(vec2(w.x*.55+t*.1,w.y*1.5-t*.16));
      c*=.965+.07*swell;
      // Slow shadows of the clouds you came through.
      c*=1.-.17*sun*smoothstep(.5,.72,fbm(w*.17+vec2(t*.022,0.)));
      float line=ns(vec2(w.x*2.6-t*.12,w.y*7.+t*.3));
      c=mix(c,shal,smoothstep(.8,.96,line)*.1);
      // Surf: one line that breathes at the beach, two that drift out and fade.
      float broken=.5+.5*smoothstep(.3,.62,ns(w*4.3+t*.18));
      c=mix(c,foam,smoothstep(.055,.0,abs(d-.05-.03*sin(t*1.1)))*.9);
      for(int i=0;i<2;i++){float k=fract(t*.085+float(i)*.5);c=mix(c,foam,smoothstep(.028,.0,abs(d-.14-k*.62))*(1.-k)*smoothstep(0.,.15,k)*.62*broken);}
      if(rain>.01){vec2 g=w*3.4,id=floor(g);float n=h1(id),k=fract(t*.9+n*9.);vec2 o=vec2(h1(id+3.),h1(id+8.))*.5+.25;float r=length((fract(g)-o)*vec2(1.,1.));c+=smoothstep(.035,.0,abs(r-k*.26))*(1.-k)*.2*rain*step(.35,n);}
      gl_FragColor=vec4(c,1.);
    }` }));
  water.position.y = -.005; water.frustumCulled = false;
  water.set = uniforms;
  return water;
}

/* Drawn over everything: white cloud that opens from the middle, and rain. */
export function veil() {
  const uniforms = { t: { value: 0 }, open: { value: 1 }, rain: { value: 0 }, wide: { value: 1 }, shade: { value: new THREE.Color("#cfdce8") } };
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `precision highp float;varying vec2 p;uniform float t,open,rain,wide;uniform vec3 shade;${noise}
    void main(){
      vec2 q=(p-.5)*vec2(wide,1.);vec4 c=vec4(1.,1.,1.,0.);
      if(open<.999){
        float z=2.7-open*1.7,k=1.5*z;vec2 b=q*k+vec2(t*.03,open*.6)+5.;b+=.45*(vec2(fbm(b*.9+2.),fbm(b*.9+9.))-.5);b=mat2(.8,.6,-.6,.8)*b;float n=fbm(b)*.8+ns(b*1.7+4.)*.2,m=n+length(q)*.42;
        float e=open*1.35-.12,a=smoothstep(e,e+.2,m);
        a=mix(a,1.,smoothstep(.12,.0,open));
        float lit=smoothstep(e+.05,e+.42,m);
        c=vec4(mix(shade,vec3(1.),max(lit,smoothstep(.2,.0,open))),a);
      }
      if(rain>.01){float r=0.;for(int i=0;i<2;i++){float n=float(i),s=1.+n*.8;vec2 v=(p*vec2(wide,1.)+vec2(p.y*-.12,0.))*vec2(52.,4.2)*s;v.y+=t*(7.4-n);float col=floor(v.x);v.y+=h1(vec2(col,n))*9.;
        r+=step(1.-rain*.42,h1(vec2(col,floor(v.y))+n*17.))*smoothstep(.055*s,.0,abs(fract(v.x)-.5))*smoothstep(.2,.7,fract(v.y))*smoothstep(1.,.88,fract(v.y))*.2;}
        c=mix(c,vec4(1.),r*(1.-c.a));}
      gl_FragColor=c;
    }` }));
  sheet.frustumCulled = false; sheet.renderOrder = 100;
  sheet.set = uniforms;
  return sheet;
}
