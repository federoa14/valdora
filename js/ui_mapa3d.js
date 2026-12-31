// =============================================================
//  VALDORA - Ciudad en 3D (WebGL2, sin librerías)
//  Dibuja la ciudad real de js/ciudad_<id>.js: cada construcción
//  en su lugar, calles, agua, verde, árboles, faroles y tránsito.
//  Lo que se ve depende del estado de cada barrio: faroles
//  prendidos, calles de tierra, pozos, charcos y basura.
//  Solo interfaz: recibe el estado y avisa los toques.
// =============================================================

const Mapa3D = (function () {
  const RAD = Math.PI / 180, CEL = 256, MAXB = 24;
  const azar = seed => { let s = seed >>> 0 || 1; return () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d); s = Math.imul(s ^ s >>> 12, 0x297a2d39); s ^= s >>> 15; s = s + 0x6d2b79f5 | 0; return (s >>> 0) / 4294967296; }; };
  const bytes = t => { const b = atob(t || ""), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const i16 = t => new Int16Array(bytes(t).buffer);

  // ---------- matrices ----------
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const persp = (f, asp, n, z) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); };
  function mirar(e, c, u) {
    let fx = c[0] - e[0], fy = c[1] - e[1], fz = c[2] - e[2]; let l = Math.hypot(fx, fy, fz); fx /= l; fy /= l; fz /= l;
    let sx = fy * u[2] - fz * u[1], sy = fz * u[0] - fx * u[2], sz = fx * u[1] - fy * u[0]; l = Math.hypot(sx, sy, sz); sx /= l; sy /= l; sz /= l;
    const ux = sy * fz - sz * fy, uy = sz * fx - sx * fz, uz = sx * fy - sy * fx;
    return new Float32Array([sx, ux, -fx, 0, sy, uy, -fy, 0, sz, uz, -fz, 0, -(sx * e[0] + sy * e[1] + sz * e[2]), -(ux * e[0] + uy * e[1] + uz * e[2]), fx * e[0] + fy * e[1] + fz * e[2], 1]);
  }

  // ---------- sombreadores ----------
  const COMUN = `#version 300 es
precision highp float; precision highp int;
uniform mat4 uM; uniform vec3 uOjo; uniform float uNoche, uT, uDist; uniform vec4 uBar[${MAXB}]; uniform vec4 uEstA[${MAXB}]; uniform vec4 uEstB[${MAXB}]; uniform float uSel;
const vec3 SOL = vec3(-.42,-.52,.74);
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
vec3 ambiente(vec3 c, float luz){ vec3 dia = c*luz; vec3 noc = c*luz*vec3(.20,.25,.42); return mix(dia,noc,uNoche); }
vec3 niebla(vec3 c, vec3 p){ float d=length(p-uOjo); float k=smoothstep(uDist*2.2+900., uDist*6.+4200., d); return mix(c, mix(vec3(.72,.82,.90), vec3(.035,.055,.10), uNoche), k*.85); }
`;
  // suelo, agua y verde: mallas planas. aT = tipo
  const VS_PLANO = COMUN + `layout(location=0) in vec2 aP; uniform float uZ; out vec3 vP; void main(){ vP=vec3(aP*.5,uZ); gl_Position=uM*vec4(vP,1.); }`;
  const FS_PLANO = COMUN + `in vec3 vP; uniform float uTipo; uniform float uIdx; out vec4 o;
void main(){ vec2 p=vP.xy; vec3 c; float a=1.; float n=ruido(p*.035)*.6+ruido(p*.21)*.4;
  if(uTipo<.5){ c=mix(vec3(.55,.66,.38),vec3(.66,.72,.45),n); float q=step(.5,ruido(p*.004+7.)); c=mix(c,c*vec3(1.05,1.,.84),q*.35); }
  else if(uTipo<1.5){ float w=sin(p.x*.05+uT*.7+ruido(p*.03)*6.)*.5+sin(p.y*.07-uT*.5+ruido(p*.02+3.)*5.)*.5; c=mix(vec3(.44,.50,.42),vec3(.52,.60,.55),.5+.5*w*.6); c+=smoothstep(.93,1.,ruido(p*.22+uT*.25))*.18; }
  else if(uTipo<2.5) c=mix(vec3(.42,.63,.30),vec3(.52,.71,.36),n);
  else if(uTipo<3.5){ c=mix(vec3(.46,.68,.34),vec3(.50,.72,.38),step(.5,fract(p.x*.09))); }
  else if(uTipo<4.5) c=mix(vec3(.30,.48,.25),vec3(.38,.55,.29),n);
  else if(uTipo<5.5) c=mix(vec3(.90,.83,.62),vec3(.95,.88,.68),n);
  else if(uTipo<6.5) c=mix(vec3(.66,.64,.58),vec3(.72,.70,.63),n);
  else if(uTipo<7.5){ int b=int(uIdx); vec4 v=uBar[b]; c=mix(vec3(.63,.69,.46),vec3(.70,.73,.53),n); c=mix(c,v.rgb,v.a); float in_=uEstB[b].z; if(in_>0.){ float w=ruido(p*.05+uT*.12); c=mix(c,vec3(.45,.53,.50),smoothstep(1.-in_*.8,1.05-in_*.6,ruido(p*.012+3.)*.7+w*.3+.25)); } if(uSel>=0.&&abs(uSel-uIdx)>.5) c*=.80; }
  else c=mix(vec3(.60,.68,.45),vec3(.64,.70,.48),n)*.93;
  o=vec4(niebla(ambiente(c,1.),vP),a); }`;
  // calles: aL = lado (-1..1), aD = distancia recorrida, aK = clase, tierra, azar, barrio
  const VS_CALLE = COMUN + `layout(location=0) in vec2 aP; layout(location=1) in vec2 aL; layout(location=2) in vec4 aK; uniform float uZ; out vec3 vP; out vec2 vL; flat out vec4 vK; void main(){ vP=vec3(aP,uZ); vL=aL; vK=aK; gl_Position=uM*vec4(vP,1.); }`;
  const FS_CALLE = COMUN + `in vec3 vP; in vec2 vL; flat in vec4 vK; uniform float uCapa; out vec4 o;
void main(){ int b=int(vK.w+.5); bool en=b<${MAXB}; float cal=en?uEstA[b].y:.6, agu=en?uEstA[b].z:.7, lim=en?uEstA[b].w:.7, inu=en?uEstB[b].z:0.; vec2 p=vP.xy; float n=ruido(p*.6), g=ruido(p*2.3);
  bool tierra=vK.y>.5 && vK.z>uEstB[en?b:0].w*(en?1.:0.); vec3 c;
  if(uCapa<.5){ if(vK.x>5.5) discard; c=tierra?mix(vec3(.60,.66,.40),vec3(.68,.70,.46),n):mix(vec3(.80,.79,.74),vec3(.86,.85,.80),step(.5,fract(vL.y*.35))*.5+n*.5); }
  else { c=tierra?mix(vec3(.70,.58,.41),vec3(.79,.68,.50),n*.6+g*.4):mix(vec3(.36,.37,.40),vec3(.42,.43,.46),n*.5+g*.5);
    if(vK.x>6.5) c=mix(vec3(.45,.38,.32),vec3(.30,.27,.26),step(.6,fract(vL.y*.8)))+step(abs(abs(vL.x)-.42),.07)*.35; else if(vK.x>4.5) c=mix(vec3(.84,.80,.72),vec3(.78,.73,.65),step(.5,fract(vL.y*.5)));
    else { if(tierra) c*=1.-.14*smoothstep(.25,.05,abs(abs(vL.x)-.4));
      if(!tierra&&vK.x<2.5&&uDist<2600.){ float ln=smoothstep(.05,.02,abs(vL.x))*step(.45,fract(vL.y/7.)); c=mix(c,vec3(.95,.90,.62),ln*(vK.x<1.5?.95:.6)); if(vK.x<1.5) c=mix(c,vec3(.9),smoothstep(.03,.01,abs(abs(vL.x)-.86))*.7); }
      float poz=ruido(p*.28+11.)*.75+ruido(p*.9)*.25; float um=mix(.60,1.05,cal); if(uDist<2200.) c=mix(c,tierra?vec3(.48,.38,.26):vec3(.20,.19,.19),smoothstep(um,um+.06,poz)*.85);
      float ch=ruido(p*.13+31.); float ua=mix(.62,1.08,agu)-inu*.62; c=mix(c,vec3(.42,.55,.62)+.10*sin(uT*1.3+p.x),smoothstep(ua,ua+.05,ch)*.8); } }
  if(en){ vec4 v=uBar[b]; c=mix(c,v.rgb,v.a*.30); } if(uSel>=0.&&abs(uSel-vK.w)>.5) c*=.84;
  o=vec4(niebla(ambiente(c,1.),vP),1.); }`;
  // construcciones: una caja con techo, repetida por instancia
  const VS_CASA = COMUN + `layout(location=0) in vec3 aV; layout(location=1) in vec3 aN; layout(location=2) in vec2 aXY; layout(location=3) in vec4 aD; layout(location=4) in vec4 aE; uniform float uSombra;
out vec3 vP; out vec3 vN; out vec3 vLo; flat out vec4 vE; flat out vec3 vTam; flat out float vRnd;
void main(){ vec2 t=aD.xy*.5; float alt=aD.z*.1; float cu=aD.w*.1; float an=aE.x/256.*3.14159265; float ca=cos(an), sa=sin(an);
  vec3 l=vec3(aV.x*t.x, aV.y*t.y, aV.z<1.5?aV.z*alt:alt+cu); vec2 w=vec2(l.x*ca-l.y*sa,l.x*sa+l.y*ca)+aXY*.25; float z=l.z;
  if(uSombra>.5){ w+=vec2(.62,.74)*z*.85; z=.14; }
  vec3 n=aN; if(aN.z>.1) n=cu<=0.?vec3(0.,0.,1.):normalize(vec3(0.,aN.y*2.*cu/max(t.y,1.),1.));
  vN=vec3(n.x*ca-n.y*sa,n.x*sa+n.y*ca,n.z); vP=vec3(w,z); vLo=l; vE=aE; vTam=vec3(t,alt); vRnd=fract(sin(dot(aXY,vec2(12.9898,78.233)))*43758.5453); gl_Position=uM*vec4(vP,1.); }`;
  const FS_CASA = COMUN + `in vec3 vP; in vec3 vN; in vec3 vLo; flat in vec4 vE; flat in vec3 vTam; flat in float vRnd; uniform float uSombra; out vec4 o;
vec3 pared(float r, float tipo){ if(tipo>2.5) return mix(vec3(.80,.80,.78),vec3(.70,.74,.78),r); vec3 a[8]=vec3[8](vec3(.96,.94,.88),vec3(.93,.86,.72),vec3(.98,.97,.95),vec3(.86,.80,.70),vec3(.92,.76,.62),vec3(.80,.86,.86),vec3(.95,.84,.74),vec3(.82,.60,.48)); return a[int(r*7.99)]; }
vec3 techo(float r, float tipo){ if(tipo<.5) return mix(vec3(.72,.36,.24),vec3(.82,.47,.31),r); if(tipo<1.5) return mix(vec3(.62,.65,.67),vec3(.76,.78,.79),r); if(tipo<2.5) return mix(vec3(.74,.70,.65),vec3(.84,.81,.76),r); return mix(vec3(.55,.62,.68),vec3(.74,.77,.78),r); }
void main(){ if(uSombra>.5){ o=vec4(0.,0.,.05,mix(.26,.16,uNoche)); return; }
  float tipo=vE.y; int b=int(vE.z+.5); bool en=b<${MAXB}; float luz=en?uEstA[b].x:.6; vec3 N=normalize(vN); float dif=max(dot(N,SOL),0.); float sh=.62+.48*dif; vec3 c; float brillo=0.; float r2=fract(vRnd*17.3), r3=fract(vRnd*91.7);
  if(abs(N.z)>.15){ c=techo(r2,tipo); if(tipo<.5) c*=.93+.07*step(.5,fract((abs(vLo.y))*1.6)); else if(tipo>2.5||tipo>.5&&tipo<1.5) c*=.94+.06*step(.5,fract(vLo.x*1.1)); else { vec2 q=abs(vLo.xy)/(vTam.xy*.5); if(max(q.x,q.y)>1.-.5/max(1.,min(vTam.x,vTam.y)*.5)) c*=1.10; } sh=.70+.42*dif; }
  else { c=pared(vRnd,tipo); bool cara=abs(vLo.x)>vTam.x*.5-.02; float u=cara?vLo.y:vLo.x; float an=cara?vTam.y:vTam.x; float pisos=max(1.,floor(vTam.z/2.8+.2)); float hp=vTam.z/pisos; float z=mod(vLo.z,hp)/hp; float piso=floor(vLo.z/hp);
    if(uDist<1500.){ float cols=max(1.,floor(an/3.2)); float uu=(u/an+.5)*cols; float fu=fract(uu); float id=floor(uu)+piso*13.+(cara?31.:0.);
      bool puerta=piso<.5&&!cara&&vLo.y<0.&&floor(uu)==floor(cols*.5)&&tipo<2.5; float ho=h1(vec2(id,vRnd*50.));
      if(puerta){ if(fu>.33&&fu<.67&&z<.76) c=mix(vec3(.42,.26,.16),vec3(.20,.33,.36),step(.6,r3)); }
      else if(tipo<2.5?(fu>.26&&fu<.74&&z>.36&&z<.76&&ho>.18):(fu>.1&&fu<.9&&z>.72&&z<.86)){ vec3 vi=mix(vec3(.30,.42,.52),vec3(.55,.68,.76),z); float pr=step(.52,h1(vec2(id*1.7,vRnd*31.)))*uNoche; c=mix(vi,vec3(1.,.80,.45),pr*.95); brillo=pr; }
      if(z<.05&&piso<.5) c*=.82; }
    sh*=.90+.10*smoothstep(0.,1.5,vLo.z); }
  vec3 col=ambiente(c,sh); col+=c*uNoche*luz*vec3(.30,.21,.10)*(.6+.4*(1.-min(1.,vLo.z/9.))); if(brillo>.5) col=mix(col,vec3(1.,.78,.42),.9);
  if(en){ vec4 v=uBar[b]; col=mix(col,v.rgb*mix(1.,.55,uNoche)*(.55+.45*sh),v.a*(abs(N.z)>.15?.62:.42)); }
  if(uSel>=0.&&abs(uSel-vE.z)>.5) col*=.80; o=vec4(niebla(col,vP),1.); }`;
  // objetos chicos: árboles, faroles, tanques, bolsas, autos. aO = x,y,z,escala  aC = color rgb, giro
  const VS_OBJ = COMUN + `layout(location=0) in vec3 aV; layout(location=1) in vec3 aN; layout(location=2) in vec4 aO; layout(location=3) in vec4 aC; layout(location=4) in vec2 aB; uniform float uModo; uniform float uCorte; out vec3 vP; out vec3 vN; out vec3 vC; out float vZ; flat out float vBa;
void main(){ int b=int(aB.x+.5); bool en=b<${MAXB}; float ve=1.; if(uModo>1.5&&uModo<2.5) ve=step(en?uEstA[b].w:.8,aB.y); if(aB.y>uCorte&&uModo<1.5) ve=0.;
  float ca=cos(aC.w), sa=sin(aC.w); vec3 v=aV*aO.w*ve; vP=vec3(v.x*ca-v.y*sa,v.x*sa+v.y*ca,v.z)+aO.xyz; vN=vec3(aN.x*ca-aN.y*sa,aN.x*sa+aN.y*ca,aN.z); vC=aC.rgb; vZ=aV.z; vBa=aB.x; gl_Position=uM*vec4(vP,1.); }`;
  const FS_OBJ = COMUN + `in vec3 vP; in vec3 vN; in vec3 vC; in float vZ; flat in float vBa; uniform float uModo; out vec4 o;
void main(){ vec3 c=vC; float sh=.62+.5*max(dot(normalize(vN),SOL),0.); if(uModo<.5){ if(vZ<.24) c=vec3(.42,.31,.21); sh*=.80+.30*vZ; } if(uModo>2.5&&vZ>.48&&vZ<.80) c=vec3(.20,.27,.33); vec3 k=ambiente(c,sh); if(uSel>=0.&&abs(uSel-vBa)>.5&&uModo<2.5) k*=.82; o=vec4(niebla(k,vP),1.); }`;
  // luz de los faroles: mancha en el piso y punto brillante. Se apagan según el estado del barrio
  const VS_LUZ = COMUN + `layout(location=0) in vec2 aV; layout(location=1) in vec4 aF; uniform float uPunto; out vec2 vU; out float vOn; out vec3 vP;
void main(){ int b=int(aF.z+.5); float luz=b<${MAXB}?uEstA[b].x:.6; vOn=step(aF.w,luz); float par=aF.w>luz-.05?step(.35,fract(sin(uT*3.+aF.x)*7.)):1.; vOn*=par; vU=aV; float r=uPunto>.5?clamp(uDist*.0042,.4,16.):21.; vP=vec3(aF.xy,uPunto>.5?6.4:.32);
  if(uPunto>.5){ vec4 q=uM*vec4(vP,1.); vec4 q2=uM*vec4(vP+vec3(0.,0.,r),1.); float s=abs(q2.y/q2.w-q.y/q.w); gl_Position=q+vec4(aV*vec2(s*uSel,s)*q.w*vOn,0.,0.); } else { vP.xy+=aV*r; gl_Position=uM*vec4(vP,1.); if(vOn<.5) gl_Position=vec4(2.,2.,2.,1.); } }`;
  const FS_LUZ = COMUN + `in vec2 vU; in float vOn; in vec3 vP; uniform float uPunto; out vec4 o; void main(){ float d=length(vU); if(d>1.||vOn<.5) discard; float k=1.-d; float a=uPunto>.5?k*k*1.5:k*k*.62; o=vec4(vec3(1.,.82,.50)*a*uNoche,1.); }`;
  const VS_LINEA = COMUN + `layout(location=0) in vec2 aP; out vec3 vP; void main(){ vP=vec3(aP,.5); gl_Position=uM*vec4(vP,1.); gl_Position.z-=.0004*gl_Position.w; }`;
  const FS_LINEA = COMUN + `in vec3 vP; uniform vec4 uCol; out vec4 o; void main(){ o=uCol; }`;

  // ---------- mallas base ----------
  const CASA = (() => { const v = [], q = (a, b, c, d, n) => [a, b, c, a, c, d].forEach(p => v.push(...p, ...n));
    const p = (x, y, z) => [x * .5, y * .5, z];
    q(p(-1, -1, 0), p(1, -1, 0), p(1, -1, 1), p(-1, -1, 1), [0, -1, 0]); q(p(1, 1, 0), p(-1, 1, 0), p(-1, 1, 1), p(1, 1, 1), [0, 1, 0]);
    q(p(1, -1, 0), p(1, 1, 0), p(1, 1, 1), p(1, -1, 1), [1, 0, 0]); q(p(-1, 1, 0), p(-1, -1, 0), p(-1, -1, 1), p(-1, 1, 1), [-1, 0, 0]);
    // techo a dos aguas: la cumbrera corre por el lado largo (z = 2 marca la cumbrera; sin cumbrera queda plano)
    q(p(-1, -1, 1), p(1, -1, 1), p(1, 0, 2), p(-1, 0, 2), [0, -1, 1]); q(p(1, 1, 1), p(-1, 1, 1), p(-1, 0, 2), p(1, 0, 2), [0, 1, 1]);
    v.push(...p(1, -1, 1), 1, 0, 0, ...p(1, 1, 1), 1, 0, 0, ...p(1, 0, 2), 1, 0, 0, ...p(-1, 1, 1), -1, 0, 0, ...p(-1, -1, 1), -1, 0, 0, ...p(-1, 0, 2), -1, 0, 0);
    return new Float32Array(v); })();
  function revol(perfil, lados) { // perfil: [[radio, z], ...]
    const v = []; for (let i = 0; i < perfil.length - 1; i++) for (let k = 0; k < lados; k++) { const [r0, z0] = perfil[i], [r1, z1] = perfil[i + 1], a = k / lados * 2 * Math.PI, b = (k + 1) / lados * 2 * Math.PI, nz = (r0 - r1) / Math.hypot(z1 - z0, r0 - r1 || 1e-6);
      const P = (r, z, t) => [r * Math.cos(t), r * Math.sin(t), z, Math.cos(t) * Math.sqrt(1 - nz * nz), Math.sin(t) * Math.sqrt(1 - nz * nz), nz]; v.push(...P(r0, z0, a), ...P(r0, z0, b), ...P(r1, z1, b), ...P(r0, z0, a), ...P(r1, z1, b), ...P(r1, z1, a)); }
    return new Float32Array(v); }
  const ARBOL = revol([[.045, 0], [.04, .3], [.26, .32], [.38, .5], [.34, .72], [.18, .92], [0, 1]], 6);
  const TANQUE = revol([[.5, 0], [.5, .8], [.3, 1], [0, 1.02]], 7), BOLSA = revol([[.5, 0], [.6, .3], [.35, .7], [0, .85]], 5), POSTE = revol([[.012, 0], [.009, 1]], 4);
  const caja = (x0, x1, y0, y1, z0, z1, v) => { const f = [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]], [[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [0, 1, 0]], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]], [[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]]]; for (const [a, b, c, d, n] of f) for (const p of [a, b, c, a, c, d]) v.push(...p, ...n); };
  const AUTO = (() => { const v = []; caja(-1, 1, -.45, .45, .1, .46, v); caja(-.55, .5, -.4, .4, .46, .82, v); return new Float32Array(v); })();
  const MICRO = (() => { const v = []; caja(-1, 1, -.27, .27, .08, .47, v); caja(-.98, .98, -.26, .26, .47, .81, v); return new Float32Array(v); })();
  const ANCHO = [15, 12, 9.5, 7.5, 5, 7, 2, 4.2];

  function crear(cont, C, op) {
    const cv = document.createElement("canvas"); cv.className = "m3d-gl"; cv.tabIndex = 0; cv.setAttribute("role", "application"); cv.setAttribute("aria-label", `Mapa en 3D de ${C.nombre}. Flechas para mover, más y menos para acercar, Q y E para girar. Los barrios también se eligen desde la lista.`);
    const tx = document.createElement("canvas"); tx.className = "m3d-txt"; tx.setAttribute("aria-hidden", "true");
    const pines = document.createElement("div"); pines.className = "m3d-pines";
    cont.append(cv, tx, pines);
    const gl = cv.getContext("webgl2", { antialias: true, stencil: true, alpha: false, powerPreference: "high-performance" });
    if (!gl) { cv.remove(); tx.remove(); pines.remove(); return null; }
    const g2 = tx.getContext("2d"); const NB = C.barrios.length;
    let progs = {}, B = {}, perdido = false;
    const U = {};
    function prog(n, vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(n + ": " + gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(n + ": " + gl.getProgramInfoLog(p)); progs[n] = p; U[n] = new Proxy({}, { get: (o, k) => k in o ? o[k] : (o[k] = gl.getUniformLocation(p, k)) }); }
    const buf = (d, uso = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, uso); return b; };

    // ---------- datos (se arman una sola vez) ----------
    const D = {}; const rnd = azar(C.nCasas);
    (function casas() {
      const n = C.nCasas, d = i16(C.casasXY), wh = bytes(C.casasWH), an = bytes(C.casasAng), pi = bytes(C.casasPisos), ba = bytes(C.casasBar), cen = C.barrios[0];
      const out = new ArrayBuffer(n * 12), xy = new Int16Array(out), u8 = new Uint8Array(out); let x = 0, y = 0; const tan = []; D.celdas = []; let act = null;
      for (let i = 0; i < n; i++) {
        x = x + d[i] << 16 >> 16; y = y + d[n + i] << 16 >> 16; const X = x * .25, Y = y * .25, w = wh[i] * .5, h = wh[n + i] * .5, ar = w * h, r = rnd(), r2 = rnd(); const dc = Math.hypot(X - cen.x, Y - cen.y), b = ba[i], perfil = b < NB ? C.barrios[b].perfil : "agro";
        // tipo: 0 teja, 1 chapa, 2 losa, 3 galpón. Los pisos se estiman salvo donde OpenStreetMap los tiene cargados
        const galpon = ar > 520 || (ar > 260 && Math.min(w, h) > 13 && dc > 900); let pisos = pi[i] || 1, tipo = galpon ? 3 : r < (perfil === "norte" ? .62 : perfil === "capital" ? .14 : .34) ? 1 : r < (perfil === "norte" ? .72 : perfil === "capital" ? .34 : .62) ? 0 : 2;
        if (!pi[i] && !galpon) { if (dc < 750 && ar > 90 && r2 < .34) pisos = 2 + (r2 < .10 ? 1 : 0) + (r2 < .022 && ar > 170 ? 3 + Math.floor(r2 * 300) : 0); else if (ar > 85 && r2 < .13) pisos = 2; }
        if (pisos > 1) tipo = 2; const alt = galpon ? 5.5 + r2 * 2.5 : ar < 26 ? 2.3 : 2.9 * pisos + .3; const cu = tipo === 0 ? Math.min(2.4, h * .24) : tipo === 1 ? Math.min(1.2, h * .10) : tipo === 3 ? Math.min(3, h * .12) : 0;
        xy[i * 6] = x; xy[i * 6 + 1] = y; const o = i * 12 + 4; u8[o] = wh[i]; u8[o + 1] = wh[n + i]; u8[o + 2] = Math.min(255, Math.round(alt * 10)); u8[o + 3] = Math.round(cu * 10); u8[o + 4] = an[i]; u8[o + 5] = tipo; u8[o + 6] = b;
        if (tipo === 2 && ar > 45 && pisos < 4 && r2 > .45) tan.push(X, Y, alt, 1.5, .18, .19, .21, r * 6, b, .5);
        const cx = Math.floor((X + 16384) / CEL), cy = Math.floor((Y + 16384) / CEL); if (!act || act.cx !== cx || act.cy !== cy) { act = { cx, cy, i, n: 0, x: (cx + .5) * CEL - 16384, y: (cy + .5) * CEL - 16384 }; D.celdas.push(act); } act.n++;
      }
      D.casas = out; D.tan = new Float32Array(tan);
    })();
    (function calles() {
      const m = bytes(C.calMeta), p = i16(C.calPts), v = [], ac = []; D.calles = []; let k = 0; const faroles = [], arb = [], bol = [], nodos = new Map(); const clave = (x, y) => Math.round(x / 3) + "," + Math.round(y / 3);
      for (let i = 0; i < C.nCalles; i++) {
        const cl = m[i * 5] & 7, tie = m[i * 5] >> 3 & 1, n = m[i * 5 + 1], nom = m[i * 5 + 2] | m[i * 5 + 3] << 8, b = m[i * 5 + 4], q = []; for (let j = 0; j < n; j++, k++) q.push([p[k * 2] * .5, p[k * 2 + 1] * .5]);
        let L = 0; const s = [0]; for (let j = 1; j < n; j++) s.push(L += Math.hypot(q[j][0] - q[j - 1][0], q[j][1] - q[j - 1][1])); const r = rnd(); const cal = { i, cl, tie, nom, b, q, s, L, r }; D.calles.push(cal);
        const cinta = (dst, a, ext) => { for (let j = 0; j < n - 1; j++) { let [x0, y0] = q[j], [x1, y1] = q[j + 1]; const l = Math.hypot(x1 - x0, y1 - y0); if (l < .05) continue; const tx = (x1 - x0) / l, ty = (y1 - y0) / l; const e0 = j === 0 ? ext : 0, e1 = j === n - 2 ? ext : 0;
            // inglete simple entre tramos
            const nor = jj => { if (jj <= 0 || jj >= n - 1) return [-ty, tx, 1]; const a0 = q[jj - 1], a1 = q[jj], a2 = q[jj + 1]; const l0 = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, l1 = Math.hypot(a2[0] - a1[0], a2[1] - a1[1]) || 1; let nx = -(a1[1] - a0[1]) / l0 - (a2[1] - a1[1]) / l1, ny = (a1[0] - a0[0]) / l0 + (a2[0] - a1[0]) / l1; const ln = Math.hypot(nx, ny) || 1; nx /= ln; ny /= ln; return [nx, ny, 1 / Math.max(.5, nx * -ty + ny * tx)]; };
            const A = nor(j), Z = nor(j + 1); x0 -= tx * e0; y0 -= ty * e0; x1 += tx * e1; y1 += ty * e1; const P = (x, y, N, la, dd) => dst.push(x + N[0] * N[2] * a * la, y + N[1] * N[2] * a * la, la, dd, cl, tie, r, b);
            P(x0, y0, A, -1, s[j]); P(x1, y1, Z, -1, s[j + 1]); P(x1, y1, Z, 1, s[j + 1]); P(x0, y0, A, -1, s[j]); P(x1, y1, Z, 1, s[j + 1]); P(x0, y0, A, 1, s[j]); } };
        const an = ANCHO[cl] / 2; cinta(v, an, cl < 5 ? an * .8 : 0); if (cl < 5) cinta(ac, an + 2.3, an + 1.5);
        // faroles, árboles y bolsas a lo largo de la vereda
        const punto = t => { let j = 1; while (j < n - 1 && s[j] < t) j++; const f = (t - s[j - 1]) / Math.max(.01, s[j] - s[j - 1]), a0 = q[j - 1], a1 = q[j], l = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1; return [a0[0] + (a1[0] - a0[0]) * f, a0[1] + (a1[1] - a0[1]) * f, (a1[0] - a0[0]) / l, (a1[1] - a0[1]) / l]; };
        cal.punto = punto;
        if (cl < 6 && b !== 255) { for (let t = 14 + r * 12; t < L; t += cl < 2 ? 30 : 42) { const [x, y, tx, ty] = punto(t), la = (Math.floor(t) % 2 ? 1 : -1) * (an + 1); faroles.push(x - ty * la, y + tx * la, b, rnd()); }
          for (let t = 6 + rnd() * 9; t < L - 4; t += 9 + rnd() * 17) for (const la of [-1, 1]) if (rnd() < .5) { const [x, y, tx, ty] = punto(t), d2 = (an + 1.6) * la, e = 4.2 + rnd() * 4, vr = rnd(); arb.push(x - ty * d2, y + tx * d2, .1, e, .24 + vr * .16, .44 + vr * .16, .18 + vr * .08, rnd() * 6, b, rnd()); }
          for (let t = 10; t < L; t += 55) if (rnd() < .8) for (let z = 0; z < 3; z++) { const [x, y, tx, ty] = punto(t), d2 = an + .6 + z * .7, g = rnd(); bol.push(x - ty * d2 + tx * z * .8, y + tx * d2 + ty * z * .8, .1, .9 + g * .7, .12 + g * .5, .13 + g * .35, .16 + g * .2, g * 6, b, .06 + rnd() * .8); } }
        if (cl < 4 && L > 25) for (const [e, pt] of [[0, q[0]], [1, q[n - 1]]]) { const c = clave(...pt); if (!nodos.has(c)) nodos.set(c, []); nodos.get(c).push([cal, e]); }
      }
      const suelto = (t, dens, alto) => { const a = i16(t); for (let i = 0; i < a.length; i += 6) { const x0 = a[i] / 2, y0 = a[i + 1] / 2, x1 = a[i + 2] / 2, y1 = a[i + 3] / 2, x2 = a[i + 4] / 2, y2 = a[i + 5] / 2, ar = Math.abs((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)) / 2; let c = ar * dens; c = Math.min(400, Math.floor(c) + (rnd() < c % 1 ? 1 : 0)); for (let j = 0; j < c; j++) { let u = rnd(), w = rnd(); if (u + w > 1) { u = 1 - u; w = 1 - w; } const vr = rnd(); arb.push(x0 + (x1 - x0) * u + (x2 - x0) * w, y0 + (y1 - y0) * u + (y2 - y0) * w, .1, alto + rnd() * 5, .20 + vr * .16, .40 + vr * .16, .16 + vr * .08, vr * 6, 255, rnd()); } } };
      suelto(C.verde, .0022, 5); suelto(C.bosque, .008, 6);
      // los árboles, en celdas para dibujar solo los cercanos
      const N = arb.length / 10, ord = new Uint32Array(N), kk = new Float64Array(N); for (let i = 0; i < N; i++) { ord[i] = i; kk[i] = Math.floor((arb[i * 10] + 16384) / 512) * 1000 + Math.floor((arb[i * 10 + 1] + 16384) / 512); } ord.sort((a, z) => kk[a] - kk[z]);
      const A = new Float32Array(N * 10); D.celA = []; let act = null; ord.forEach((o, i) => { for (let j = 0; j < 10; j++) A[i * 10 + j] = arb[o * 10 + j]; if (!act || act.k !== kk[o]) { act = { k: kk[o], i, n: 0, x: (Math.floor(kk[o] / 1000) + .5) * 512 - 16384, y: (kk[o] % 1000 + .5) * 512 - 16384 }; D.celA.push(act); } act.n++; });
      D.arb = A; D.cal = new Float32Array(v); D.ver = new Float32Array(ac); D.far = new Float32Array(faroles); D.bol = new Float32Array(bol); D.nodos = nodos; D.clave = clave;
      const post = []; for (let i = 0; i < faroles.length; i += 4) post.push(faroles[i], faroles[i + 1], 0, 6.4, .45, .47, .50, 0, faroles[i + 2], 0); D.pos = new Float32Array(post);
      const arr = []; for (const a of C.arroyos) { const w = a[a.length - 1] / 2; for (let j = 0; j < a.length - 3; j += 2) { const x0 = a[j] / 2, y0 = a[j + 1] / 2, x1 = a[j + 2] / 2, y1 = a[j + 3] / 2, l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w, ex = (x1 - x0) / l * w * .4, ey = (y1 - y0) / l * w * .4; const q = [[x0 - ex - nx, y0 - ey - ny], [x1 + ex - nx, y1 + ey - ny], [x1 + ex + nx, y1 + ey + ny], [x0 - ex + nx, y0 - ey + ny]]; for (const z of [0, 1, 2, 0, 2, 3]) arr.push(Math.round(q[z][0] * 2), Math.round(q[z][1] * 2)); } } D.arr = new Int16Array(arr);
    })();
    // bordes de barrio como cinta fina
    D.borde = C.barrios.map(b => { const v = [], w = 3.2; for (const p of b.poli) for (let j = 0; j < p.length; j += 2) { const x0 = p[j], y0 = p[j + 1], x1 = p[(j + 2) % p.length], y1 = p[(j + 3) % p.length], l = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / l * w, ty = (y1 - y0) / l * w; const q = [[x0 - tx + ty, y0 - ty - tx], [x1 + tx + ty, y1 + ty - tx], [x1 + tx - ty, y1 + ty + tx], [x0 - tx - ty, y0 - ty + tx]]; for (const z of [0, 1, 2, 0, 2, 3]) v.push(...q[z]); } return new Float32Array(v); });

    // ---------- tránsito ----------
    const COL = [[.86, .86, .87], [.20, .21, .24], [.62, .64, .67], [.72, .17, .15], [.18, .33, .58], [.93, .93, .91], [.33, .42, .35]]; const trans = D.calles.filter(c => c.cl < 4 && c.L > 30), autos = [];
    function nacer(a) { for (let k = 0; k < 14; k++) { const c = trans[Math.floor(Math.random() * trans.length)]; if (k < 13 && (c.cl === 3 && Math.random() < .55)) continue; a.c = c; a.t = Math.random() * c.L; a.s = Math.random() < .5 ? 1 : -1; break; } }
    const NAUT = Math.min(620, Math.round(trans.length / 9)); for (let i = 0; i < NAUT; i++) { const micro = i % 16 === 0, a = { micro, v: micro ? 7 : 8 + Math.random() * 6, col: micro ? [.90, .62, .16] : COL[Math.floor(Math.random() * COL.length)] }; nacer(a); autos.push(a); }
    const datA = new Float32Array(NAUT * 10); let nAut = 0, nMic = 0;
    function mover(dt) { let ia = 0; for (const mic of [false, true]) { for (const a of autos) if (a.micro === mic) {
        const b = a.c.b, cal = b < NB ? est.a[b * 4 + 1] : .6; a.t += a.s * a.v * dt * (a.c.tie ? .55 : .6 + .4 * cal);
        if (a.t < 0 || a.t > a.c.L) { const fin = a.t < 0 ? a.c.q[0] : a.c.q[a.c.q.length - 1], op2 = (D.nodos.get(D.clave(...fin)) || []).filter(x => x[0] !== a.c); if (op2.length) { const [c, e] = op2[Math.floor(Math.random() * op2.length)]; a.c = c; a.s = e ? -1 : 1; a.t = e ? c.L : 0; } else { a.s *= -1; a.t = Math.max(0, Math.min(a.c.L, a.t)); } }
        const [x, y, tx, ty] = a.c.punto(Math.max(0, Math.min(a.c.L, a.t))), la = -ANCHO[a.c.cl] * .23 * a.s, o = ia++ * 10; datA[o] = x - ty * la; datA[o + 1] = y + tx * la; datA[o + 2] = .25; datA[o + 3] = a.micro ? 5 : 2.1; datA[o + 4] = a.col[0]; datA[o + 5] = a.col[1]; datA[o + 6] = a.col[2]; datA[o + 7] = Math.atan2(ty * a.s, tx * a.s); datA[o + 8] = b; datA[o + 9] = 0; } if (!mic) nAut = ia; else nMic = ia - nAut; } }

    // ---------- estado visible ----------
    const est = { bar: new Float32Array(MAXB * 4), a: new Float32Array(MAXB * 4).fill(.7), b: new Float32Array(MAXB * 4), obj: null, sel: -1, noche: 0, nocheObj: 0, borde: true };
    est.obj = { bar: est.bar.slice(), a: est.a.slice(), b: est.b.slice() };

    // ---------- buffers ----------
    const VAO = {};
    function attr(i, b, n, t, s, o, div = 0, norm = false) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, s, o); gl.vertexAttribDivisor(i, div); }
    function plano(d) { const v = gl.createVertexArray(); gl.bindVertexArray(v); attr(0, buf(d), 2, gl.SHORT, 0, 0); return { v, n: d.length / 2 }; }
    function objeto(malla, dat, dyn) { const v = gl.createVertexArray(); gl.bindVertexArray(v); const m = buf(malla); attr(0, m, 3, gl.FLOAT, 24, 0); attr(1, m, 3, gl.FLOAT, 24, 12); const b = buf(dat, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); const o = { v, b, n: malla.length / 6, c: dat.length / 10 }; o.desde = i => { gl.bindBuffer(gl.ARRAY_BUFFER, b); attr(2, b, 4, gl.FLOAT, 40, i * 40, 1); attr(3, b, 4, gl.FLOAT, 40, i * 40 + 16, 1); attr(4, b, 2, gl.FLOAT, 40, i * 40 + 32, 1); }; o.desde(0); return o; }
    function preparar() {
      prog("plano", VS_PLANO, FS_PLANO); prog("calle", VS_CALLE, FS_CALLE); prog("casa", VS_CASA, FS_CASA); prog("obj", VS_OBJ, FS_OBJ); prog("luz", VS_LUZ, FS_LUZ); prog("linea", VS_LINEA, FS_LINEA);
      const [x0, y0, x1, y1] = C.caja, e = 5200, f = v => Math.max(-32767, Math.min(32767, v * 2)); const S0 = [x0 - e, y0 - e, x1 + e, y1 + e].map(f); B.suelo = plano(new Int16Array([S0[0], S0[1], S0[2], S0[1], S0[2], S0[3], S0[0], S0[1], S0[2], S0[3], S0[0], S0[3]]));
      B.bar = C.barrios.map(b => plano(i16(b.tri))); for (const k of ["agua", "otra", "verde", "cancha", "bosque", "arena", "indus"]) if (C[k]) B[k] = plano(i16(C[k])); B.arr = plano(D.arr);
      for (const [k, d] of [["cal", D.cal], ["ver", D.ver]]) { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = buf(d); attr(0, b, 2, gl.FLOAT, 32, 0); attr(1, b, 2, gl.FLOAT, 32, 8); attr(2, b, 4, gl.FLOAT, 32, 16); B[k] = { v, n: d.length / 8 }; }
      { const v = gl.createVertexArray(); gl.bindVertexArray(v); const m = buf(CASA); attr(0, m, 3, gl.FLOAT, 24, 0); attr(1, m, 3, gl.FLOAT, 24, 12); const b = buf(new Uint8Array(D.casas)); B.casa = { v, b, n: CASA.length / 6, desde(i) { attr(2, b, 2, gl.SHORT, 12, i * 12, 1); attr(3, b, 4, gl.UNSIGNED_BYTE, 12, i * 12 + 4, 1); attr(4, b, 4, gl.UNSIGNED_BYTE, 12, i * 12 + 8, 1); } }; B.casa.desde(0); }
      B.arb = objeto(ARBOL, D.arb); B.tan = objeto(TANQUE, D.tan); B.bol = objeto(BOLSA, D.bol); B.pos = objeto(POSTE, D.pos); B.aut = objeto(AUTO, datA, true); B.mic = objeto(MICRO, datA, true);
      { const v = gl.createVertexArray(); gl.bindVertexArray(v); attr(0, buf(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1])), 2, gl.FLOAT, 0, 0); attr(1, buf(D.far), 4, gl.FLOAT, 0, 0, 1); B.luz = { v, c: D.far.length / 4 }; }
      B.borde = D.borde.map(d => { const v = gl.createVertexArray(); gl.bindVertexArray(v); attr(0, buf(d), 2, gl.FLOAT, 0, 0); return { v, n: d.length / 2 }; }); gl.bindVertexArray(null);
    }

    // ---------- cámara ----------
    const lim = C.caja, amp = Math.max(...C.barrios.map(b => Math.hypot(b.x, b.y))); const cam = { x: C.barrios[0].x, y: C.barrios[0].y, d: 900, g: .32, p: 52 * RAD }; let vuelo = null;
    let W = 1, H = 1, DPR = 1, M = null, IM = null, ojo = [0, 0, 1];
    const acotar = () => { cam.d = Math.max(75, Math.min(amp * 3.4, cam.d)); cam.x = Math.max(lim[0], Math.min(lim[2], cam.x)); cam.y = Math.max(lim[1], Math.min(lim[3], cam.y)); cam.p = Math.max(32 * RAD, Math.min(84 * RAD, cam.p)); };
    function matriz() { acotar(); const c = Math.cos(cam.p), s = Math.sin(cam.p); ojo = [cam.x - Math.sin(cam.g) * c * cam.d, cam.y - Math.cos(cam.g) * c * cam.d, s * cam.d]; M = mul(persp(38 * RAD, W / H, cam.d * .08, cam.d * 9 + 3000), mirar(ojo, [cam.x, cam.y, 0], [Math.sin(cam.g) * s, Math.cos(cam.g) * s, c])); }
    const pant = (x, y, z = 0) => { const w = M[3] * x + M[7] * y + M[11] * z + M[15]; if (w <= 0) return null; return [((M[0] * x + M[4] * y + M[8] * z + M[12]) / w * .5 + .5) * W, (.5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w * .5) * H, w]; };
    function suelo(px, py) { // rayo de la pantalla al piso
      const nx = px / W * 2 - 1, ny = 1 - py / H * 2, a = M[0] - nx * M[3], b = M[4] - nx * M[7], c = nx * M[15] - M[12], d = M[1] - ny * M[3], e = M[5] - ny * M[7], f = ny * M[15] - M[13], det = a * e - b * d; if (Math.abs(det) < 1e-9) return null; return [(c * e - b * f) / det, (a * f - c * d) / det]; }
    const dentro = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; };
    const barrioEn = (x, y) => C.barrios.findIndex(b => b.poli.some(p => dentro(p, x, y)));
    function tamano() { const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return false; if (w !== W || h !== H) { W = w; H = h; DPR = Math.min(devicePixelRatio || 1, W * H > 700000 ? 1.5 : 2) * calidad; for (const c of [cv, tx]) { c.style.width = W + "px"; c.style.height = H + "px"; } cv.width = W * DPR; cv.height = H * DPR; const q = Math.min(devicePixelRatio || 1, 2); tx.width = W * q; tx.height = H * q; g2.setTransform(q, 0, 0, q, 0, 0); sucio = true; } return true; }
    let calidad = 1, sucio = true, vivo = true, ult = 0, T = 0, lento = 0, cuadros = 0;

    // ---------- dibujo ----------
    function usar(n, extra) { const p = progs[n], u = U[n]; gl.useProgram(p); gl.uniformMatrix4fv(u.uM, false, M); gl.uniform3fv(u.uOjo, ojo); gl.uniform1f(u.uNoche, est.noche); gl.uniform1f(u.uT, T); gl.uniform1f(u.uDist, cam.d); gl.uniform4fv(u["uBar[0]"], est.bar); gl.uniform4fv(u["uEstA[0]"], est.a); gl.uniform4fv(u["uEstB[0]"], est.b); gl.uniform1f(u.uSel, n === "luz" ? H / W : est.sel); for (const k in extra) gl.uniform1f(u[k], extra[k]); return u; }
    function visibles(cels, tam, maxD) { // tramos contiguos de celdas a la vista
      const out = []; let a = null; for (const c of cels) { const p = pant(c.x, c.y); let v; if (!p) v = Math.hypot(c.x - cam.x, c.y - cam.y) < tam * 1.5; else { const r = tam / p[2] * H * 1.7; v = p[0] > -r && p[0] < W + r && p[1] > -r && p[1] < H + r && p[2] < maxD; } if (v) { if (a && a[0] + a[1] === c.i) a[1] += c.n; else out.push(a = [c.i, c.n]); } } return out; }
    function pintar() {
      gl.viewport(0, 0, cv.width, cv.height); const ci = est.noche; gl.clearColor(.72 + (.035 - .72) * ci, .82 + (.055 - .82) * ci, .90 + (.10 - .90) * ci, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      let u = usar("plano"); const pl = (b, t, i = 0) => { if (!b || !b.n) return; gl.uniform1f(u.uTipo, t); gl.uniform1f(u.uIdx, i); gl.bindVertexArray(b.v); gl.drawArrays(gl.TRIANGLES, 0, b.n); }; gl.uniform1f(u.uZ, 0);
      pl(B.suelo, 0); pl(B.otra, 8); B.bar.forEach((b, i) => pl(b, 7, i)); pl(B.indus, 6); pl(B.verde, 2); pl(B.bosque, 4); pl(B.cancha, 3); pl(B.arena, 5); pl(B.agua, 1); pl(B.arr, 1);
      usar("calle", { uZ: .05, uCapa: 0 }); if (cam.d < 5200) { gl.bindVertexArray(B.ver.v); gl.drawArrays(gl.TRIANGLES, 0, B.ver.n); } gl.uniform1f(U.calle.uCapa, 1); gl.bindVertexArray(B.cal.v); gl.drawArrays(gl.TRIANGLES, 0, B.cal.n);
      if (est.noche > .02) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); usar("luz", { uPunto: 0 }); gl.bindVertexArray(B.luz.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, B.luz.c); gl.disable(gl.BLEND); }
      const tr = visibles(D.celdas, CEL, cam.d * 9 + 3000); gl.bindVertexArray(B.casa.v);
      if (cam.d < 2600) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.INCR, gl.INCR); usar("casa", { uSombra: 1 }); for (const [i, n] of tr) { B.casa.desde(i); gl.drawArraysInstanced(gl.TRIANGLES, 0, B.casa.n, n); } gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); }
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); usar("casa", { uSombra: 0 }); for (const [i, n] of tr) { B.casa.desde(i); gl.drawArraysInstanced(gl.TRIANGLES, 0, B.casa.n, n); }
      const ob = (o, modo, n = o.c, corte = 1) => { usar("obj", { uModo: modo, uCorte: corte }); gl.bindVertexArray(o.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, o.n, n); };
      if (cam.d < 3400) { usar("obj", { uModo: 0, uCorte: cam.d < 1500 ? 1 : .45 }); gl.bindVertexArray(B.arb.v); for (const [i, n] of visibles(D.celA, 512, cam.d * 5)) { B.arb.desde(i); gl.drawArraysInstanced(gl.TRIANGLES, 0, B.arb.n, n); } }
      if (cam.d < 1300) { ob(B.tan, 1); ob(B.bol, 2); } if (cam.d < 900) ob(B.pos, 1);
      if (cam.d < 2600) { gl.bindBuffer(gl.ARRAY_BUFFER, B.aut.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, datA); ob(B.aut, 3, nAut); gl.bindBuffer(gl.ARRAY_BUFFER, B.mic.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, datA.subarray(nAut * 10)); ob(B.mic, 3, nMic); }
      if (est.noche > .02) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); usar("luz", { uPunto: 1 }); gl.bindVertexArray(B.luz.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, B.luz.c); gl.depthMask(true); gl.disable(gl.BLEND); }
      if (cam.d > 1100 || est.sel >= 0) { gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); u = usar("linea"); const lin = (i, r, g, b, a) => { gl.uniform4f(u.uCol, r, g, b, a); gl.bindVertexArray(B.borde[i].v); gl.drawArrays(gl.TRIANGLES, 0, B.borde[i].n); }; if (cam.d > 1100) for (let i = 0; i < NB; i++) if (i !== est.sel) lin(i, .06, .13, .24, .55); if (est.sel >= 0) lin(est.sel, 1, .83, .30, 1); gl.disable(gl.BLEND); }
      gl.bindVertexArray(null);
    }
    const ORD_HITO = { salud: "✚", escuela: "▪", plaza: "♣", deporte: "●", iglesia: "✝", publico: "★", basural: "▲", otro: "•" };
    function textos() {
      g2.clearRect(0, 0, W, H); const oc = []; const libre = (x, y, w, h) => { for (const o of oc) if (Math.abs(o[0] - x) < (o[2] + w) / 2 && Math.abs(o[1] - y) < (o[3] + h) / 2) return false; oc.push([x, y, w, h]); return true; }; g2.textAlign = "center"; g2.textBaseline = "middle"; g2.lineJoin = "round";
      const claro = est.noche > .5; if (cam.d > 700 || rotulos) { C.barrios.forEach((b, i) => { const p = pant(b.x, b.y, 12); if (!p || p[0] < -80 || p[0] > W + 80 || p[1] < 0 || p[1] > H) return; const f = i === est.sel ? 15 : cam.d > amp * 2 ? 11.5 : 13; g2.font = `700 ${f}px system-ui,sans-serif`; const pal = b.nombre.split(" "), li = []; if (b.nombre.length > 15) { let a = ""; for (const w of pal) if ((a + " " + w).trim().length > 14 && a) { li.push(a); a = w; } else a = (a + " " + w).trim(); li.push(a); } else li.push(b.nombre); if (rotulos && rotulos[i]) li.push(rotulos[i]); const an = Math.max(...li.map(t => g2.measureText(t).width)); if (i !== est.sel && !libre(p[0], p[1], an + 8, li.length * f * 1.15 + 4)) return; g2.lineWidth = 4; g2.strokeStyle = "rgba(6,16,32,.88)"; g2.fillStyle = i === est.sel ? "#ffd34d" : "#fff"; li.forEach((t, j) => { const y = p[1] + (j - (li.length - 1) / 2) * f * 1.12; g2.strokeText(t, p[0], y); g2.fillText(t, p[0], y); }); }); }
      if (cam.d < 2200) for (const [n, t, x, y] of C.hitos) { if (cam.d > 900 && t === "escuela") continue; const p = pant(x, y, 9); if (!p || p[0] < 0 || p[0] > W || p[1] < 0 || p[1] > H) continue; g2.font = "600 11.5px system-ui,sans-serif"; const s = `${ORD_HITO[t] || "•"} ${n.length > 30 ? n.slice(0, 28) + "…" : n}`, w = g2.measureText(s).width; if (!libre(p[0], p[1], w + 16, 20)) continue; g2.fillStyle = "rgba(11,26,51,.88)"; g2.beginPath(); g2.roundRect(p[0] - w / 2 - 6, p[1] - 9, w + 12, 18, 9); g2.fill(); g2.fillStyle = { salud: "#ffb3ac", plaza: "#b6e8a6", deporte: "#ffd79a" }[t] || "#e4ebf5"; g2.fillText(s, p[0], p[1] + .5); }
      if (cam.d < 1500) { const vis = new Map(); for (const c of D.calles) { if (!c.nom || c.L < 45 || c.cl > 5 || cam.d > 900 && c.cl > 2) continue; const m = c.punto(c.L / 2), p = pant(m[0], m[1]); if (!p || p[0] < 30 || p[0] > W - 30 || p[1] < 20 || p[1] > H - 20) continue; const k = c.nom + ":" + Math.round(p[0] / 330) + ":" + Math.round(p[1] / 260); if (vis.has(k)) continue; const q = pant(m[0] + m[2] * 6, m[1] + m[3] * 6); if (!q) continue; vis.set(k, 1); let an = Math.atan2(q[1] - p[1], q[0] - p[0]); if (an > Math.PI / 2) an -= Math.PI; if (an < -Math.PI / 2) an += Math.PI; const f = Math.max(10, Math.min(15, 6200 / cam.d)); const t = C.nombres[c.nom - 1].replace(/^Boulevard|^Bulevar/, "Bv.").replace("Avenida", "Av.").replace("Presidente", "Pte.").replace("General", "Gral.").replace("Doctor ", "Dr. "); g2.font = `600 ${f}px system-ui,sans-serif`; const w = g2.measureText(t).width; if (!libre(p[0], p[1], Math.abs(Math.cos(an)) * w + f, Math.abs(Math.sin(an)) * w + f)) continue; g2.save(); g2.translate(p[0], p[1]); g2.rotate(an); g2.lineWidth = 3.2; g2.strokeStyle = claro ? "rgba(5,10,20,.9)" : "rgba(40,46,56,.85)"; g2.fillStyle = "#fff"; g2.strokeText(t, 0, 0); g2.fillText(t, 0, 0); g2.restore(); } }
      for (const e of marcas) { const p = pant(e.x, e.y, e.z || 6); const v = p && p[0] > -30 && p[0] < W + 30 && p[1] > -10 && p[1] < H + 40; e.el.style.display = v ? "" : "none"; if (v) e.el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`; }
    }
    let marcas = [], rotulos = null;
    const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    function cuadro(t) {
      if (!vivo) return; requestAnimationFrame(cuadro); if (!cv.isConnected || document.hidden || perdido) { ult = t; return; } if (!tamano()) return; const dt = Math.min(.1, (t - ult) / 1000);
      const red = quieto(); const anima = !red && cam.d < 2600; if (!sucio && !vuelo && !(anima && t - ult > 30) && !(!red && t - ult > 120)) return; ult = t; T += red ? 0 : dt;
      if (vuelo) { vuelo.k = Math.min(1, vuelo.k + (red ? 1 : dt / vuelo.dur)); const k = vuelo.k * vuelo.k * (3 - 2 * vuelo.k); for (const c of ["x", "y", "g", "p"]) if (vuelo.a[c] != null) cam[c] = vuelo.de[c] + (vuelo.a[c] - vuelo.de[c]) * k; if (vuelo.a.d) cam.d = Math.exp(Math.log(vuelo.de.d) + (Math.log(vuelo.a.d) - Math.log(vuelo.de.d)) * k); if (vuelo.k >= 1) vuelo = null; }
      let ca = false; const ac = red ? 1 : Math.min(1, dt * 2.6); for (const n of ["bar", "a", "b"]) for (let i = 0; i < est[n].length; i++) { const d = est.obj[n][i] - est[n][i]; if (Math.abs(d) > .002) { est[n][i] += d * ac; ca = true; } else est[n][i] = est.obj[n][i]; } const dn = est.nocheObj - est.noche; if (Math.abs(dn) > .004) { est.noche += dn * ac; ca = true; } else est.noche = est.nocheObj;
      if (anima) mover(dt); sucio = ca; const t0 = performance.now(); matriz(); pintar(); textos();
      // si el equipo no da abasto se baja la resolución
      cuadros++; if (anima && cuadros > 20) { lento = lento * .92 + Math.max(dt * 1000, performance.now() - t0) * .08; if (lento > 62 && calidad > .55) { calidad *= .8; lento = 30; W = 0; } }
    }

    // ---------- toques ----------
    const pun = new Map(); let ini = null, movio = 0;
    const loc = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pun.set(e.pointerId, loc(e)); vuelo = null; if (pun.size === 1) movio = 0; ini = { g: cam.g, d: cam.d, p: cam.p, der: e.button === 2 || e.shiftKey || e.ctrlKey }; cv.classList.add("agarra"); });
    cv.addEventListener("pointermove", e => { if (!pun.has(e.pointerId)) return; const a = pun.get(e.pointerId), b = loc(e), l = Math.hypot(b[0] - a[0], b[1] - a[1]); movio += l; if (!M) return;
      if (pun.size === 1) { if (movio < 5) return; if (ini.der) { cam.g += (b[0] - a[0]) * .006; cam.p += (b[1] - a[1]) * .005; } else { const p = suelo(...a), q = suelo(...b); if (p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) < cam.d) { cam.x += p[0] - q[0]; cam.y += p[1] - q[1]; } } }
      else if (pun.size === 2) { const o = [...pun.entries()].find(x => x[0] !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(b[0] - o[0], b[1] - o[1]); const cen = [(a[0] + o[0]) / 2, (a[1] + o[1]) / 2], pc = suelo(...cen); const k = d0 / Math.max(10, d1); cam.d *= k; let g = Math.atan2(b[1] - o[1], b[0] - o[0]) - Math.atan2(a[1] - o[1], a[0] - o[0]); if (g > Math.PI) g -= 2 * Math.PI; if (g < -Math.PI) g += 2 * Math.PI; cam.g -= g; matriz(); const p2 = suelo((b[0] + o[0]) / 2, (b[1] + o[1]) / 2); if (pc && p2 && Math.hypot(pc[0] - p2[0], pc[1] - p2[1]) < cam.d) { cam.x += pc[0] - p2[0]; cam.y += pc[1] - p2[1]; } }
      pun.set(e.pointerId, b); matriz(); sucio = true; });
    const suelta = e => { const p = pun.get(e.pointerId); pun.delete(e.pointerId); if (!pun.size) cv.classList.remove("agarra"); if (e.type === "pointerup" && p && movio < 6 && !pun.size && !ini.der) { const q = suelo(...p); if (q) op.alTocar && op.alTocar(barrioEn(...q), q); } };
    cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta); cv.addEventListener("contextmenu", e => e.preventDefault());
    cv.addEventListener("wheel", e => { e.preventDefault(); vuelo = null; const p = loc(e), a = suelo(...p); cam.d *= Math.exp(Math.max(-90, Math.min(90, e.deltaY)) * .0022); matriz(); const b = suelo(...p); if (a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < cam.d) { cam.x += a[0] - b[0]; cam.y += a[1] - b[1]; } sucio = true; }, { passive: false });
    cv.addEventListener("keydown", e => { const s = cam.d * .12, c = Math.cos(cam.g), n = Math.sin(cam.g), m = (a, b) => { cam.x += (a * c + b * n) * s; cam.y += (-a * n + b * c) * s; }; const k = { ArrowLeft: () => m(-1, 0), ArrowRight: () => m(1, 0), ArrowUp: () => m(0, 1), ArrowDown: () => m(0, -1), "+": () => cam.d *= .8, "=": () => cam.d *= .8, "-": () => cam.d *= 1.25, q: () => cam.g -= .2, e: () => cam.g += .2 }[e.key]; if (k) { e.preventDefault(); vuelo = null; k(); sucio = true; } });
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); perdido = true; }); cv.addEventListener("webglcontextrestored", () => { progs = {}; B = {}; preparar(); perdido = false; sucio = true; });

    preparar(); mover(.01); requestAnimationFrame(cuadro);
    const api = {
      cam, C, est, amp,
      ir(a, dur = 1.1) { vuelo = { k: 0, dur, de: { ...cam }, a }; sucio = true; },
      irBarrio(i) { const b = C.barrios[i]; if (b) api.ir({ x: b.x, y: b.y, d: Math.max(420, Math.min(1500, Math.sqrt(b.km2) * 820)), p: 52 * RAD }); },
      irCiudad() { const xs = C.barrios.map(b => b.x), ys = C.barrios.map(b => b.y); api.ir({ x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, d: amp * (W < H ? 3.1 : 2.2), g: 0, p: 64 * RAD }); },
      zoom(k) { api.ir({ d: Math.max(75, cam.d * k) }, .3); }, girar(k) { api.ir({ g: cam.g + k }, .4); },
      // estado por barrio: { luz, calles, agua, limpieza (0 a 1), inund, asfalto, color: [r,g,b,a] }
      estado(l) { l.forEach((e, i) => { est.obj.a.set([e.luz, e.calles, e.agua, e.limpieza], i * 4); est.obj.b.set([0, 0, e.inund || 0, e.asfalto || 0], i * 4); est.obj.bar.set(e.color || [1, 1, 1, 0], i * 4); }); sucio = true; },
      yaMismo() { for (const n of ["bar", "a", "b"]) est[n].set(est.obj[n]); est.noche = est.nocheObj; vuelo && (vuelo.k = .9999); sucio = true; },
      noche(v) { est.nocheObj = v ? 1 : 0; sucio = true; }, elegir(i) { est.sel = i; sucio = true; },
      // un punto sobre una calle del barrio; si se pasa el nombre, sobre esa calle
      punto(bi, nombre, semilla = 1) { const r = azar(semilla * 7919 + bi); r(); const ni = nombre ? C.nombres.indexOf(nombre) + 1 : 0; let l = D.calles.filter(c => c.b === bi && c.cl > (ni ? -1 : 0) && c.cl < 4 && c.nom && c.L > 40 && (!ni || c.nom === ni)); if (!l.length && ni) l = D.calles.filter(c => c.nom === ni && c.L > 30); if (!l.length) l = D.calles.filter(c => c.b === bi && c.L > 20); if (!l.length) return [C.barrios[bi].x, C.barrios[bi].y]; const c = l[Math.floor(r() * l.length)], p = c.punto(c.L * (.3 + r() * .4)); return [p[0], p[1]]; },
      marcas(l) { pines.textContent = ""; marcas = l.map(m => { const el = document.createElement("button"); el.type = "button"; el.className = "pin " + (m.clase || ""); el.innerHTML = m.html; el.title = m.titulo; el.setAttribute("aria-label", m.titulo); el.onclick = m.alTocar; pines.append(el); return { ...m, el }; }); sucio = true; },
      rotulos(l) { rotulos = l; sucio = true; }, redibujar() { sucio = true; }, dimensiones: () => [W, H], listo: () => cuadros > 2 && !vuelo && !sucio, rendimiento: () => ({ calidad, lento, casas: C.nCasas, faroles: D.far.length / 4, arboles: D.arb.length / 10 }),
      destruir() { vivo = false; const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); cv.remove(); tx.remove(); pines.remove(); },
    };
    return api;
  }
  // carga el archivo de la ciudad recién cuando hace falta (pesa entre 0,8 y 1,4 MB)
  const espera = {};
  function cargar(id) { if (window.CIUDAD_REAL && CIUDAD_REAL[id]) return Promise.resolve(CIUDAD_REAL[id]); return espera[id] = espera[id] || new Promise((ok, mal) => { const s = document.createElement("script"); s.src = `js/ciudad_${id}.js`; s.onload = () => CIUDAD_REAL[id] ? ok(CIUDAD_REAL[id]) : mal(new Error("sin datos")); s.onerror = () => { delete espera[id]; mal(new Error("no se pudo cargar")); }; document.head.append(s); }); }
  return { crear, cargar };
})();
