// =============================================================
//  VALDORA - Provincia y país en 3D (WebGL2, sin librerías)
//  Dibuja js/territorio_<id>.js: relieve real, límites de cada
//  departamento o provincia, ríos, rutas y ciudades.
//  Solo interfaz: recibe colores y marcas, y avisa los toques.
//  Mismos mandos que js/ui_mapa3d.js.
// =============================================================

const MapaTerritorio = (function () {
  const RAD = Math.PI / 180, FOV = 36 * RAD;
  const azar = seed => { let s = seed >>> 0 || 1; return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const persp = (asp, n, z) => { const t = 1 / Math.tan(FOV / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); };

  const COMUN = `#version 300 es
precision highp float;
uniform mat4 uM; uniform float uNoche, uT, uSolo; uniform vec2 uTam, uPan; uniform vec4 uCajaM; uniform sampler2D uMasc;
// con una zona elegida, 1 adentro y 0 afuera: lo de afuera se apaga
float solo(vec2 p){ vec2 u=(p-uCajaM.xy)/(uCajaM.zw-uCajaM.xy); float k=u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:textureLod(uMasc,vec2(u.x,1.-u.y),0.).a; return mix(1.,k,uSolo); }
vec3 noc(vec3 c){ return mix(c, c*vec3(.17,.22,.38), uNoche); }`;
  const VS_SUELO = COMUN + `layout(location=0) in vec3 aP; out vec3 vP; void main(){ vP=aP; gl_Position=uM*vec4(aP,1.); }`;
  const FS_SUELO = COMUN + `in vec3 vP; uniform sampler2D uTex, uCapa; uniform vec3 uFondo; out vec4 o;
void main(){ vec2 u=vec2(vP.x/uTam.x+.5,.5-vP.y/uTam.y); vec3 c=texture(uTex,u).rgb; float ag=smoothstep(.03,.16,c.b-c.r);
  float w=sin(vP.x/uTam.x*420.+uT*1.1+sin(vP.y/uTam.x*300.)*2.)*sin(vP.y/uTam.x*380.-uT*.8); c+=ag*w*.018;
  vec4 k=texture(uCapa,u); float lu=dot(c,vec3(.35,.5,.15)); c=mix(c,k.rgb/max(k.a,.001)*(.55+.75*lu),k.a); c=noc(c); c=mix(mix(uFondo,c,.13),c,solo(vP.xy));
  vec2 b=min(u,1.-u)*uTam; float e=smoothstep(0.,uTam.x*.06,min(b.x,b.y)); o=vec4(mix(uFondo,c,e),1.); }`;
  // cintas de ancho fijo en pantalla: ríos, rutas y límites
  const VS_CINTA = COMUN + `layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec2 aL; uniform float uAncho, uSube; out float vL; out vec2 vQ;
void main(){ vQ=aL.x<.5?aA.xy:aB.xy; vec4 a=uM*vec4(aA,1.), b=uM*vec4(aB,1.); a.w=max(a.w,.001); b.w=max(b.w,.001); vec2 d=(b.xy/b.w-a.xy/a.w)*uPan; float l=length(d); d=l>.0001?d/l:vec2(1.,0.); vec4 p=aL.x<.5?a:b; vec2 n=vec2(-d.y,d.x)*aL.y+d*(aL.x*2.-1.)*.5; p.xy+=n*uAncho/uPan*p.w; p.z-=uSube*p.w; vL=aL.y; gl_Position=p; }`;
  const FS_CINTA = COMUN + `in float vL; in vec2 vQ; uniform vec4 uCol; uniform float uBrillo, uTenue; out vec4 o; void main(){ vec3 c=mix(noc(uCol.rgb),uCol.rgb,uBrillo); o=vec4(c,uCol.a*smoothstep(1.,.55,abs(vL))*max(solo(vQ),uTenue)); }`;
  const VS_CAJA = COMUN + `layout(location=0) in vec3 aV; layout(location=1) in vec3 aN; layout(location=2) in vec4 aP; layout(location=3) in vec4 aT; uniform float uEsc; out vec3 vN; out vec3 vC; out vec3 vL; out float vR;
void main(){ float ca=cos(aT.w), sa=sin(aT.w); vec3 v=aV*vec3(aT.xy,aT.z)*uEsc*step(.5,solo(aP.xy)); vec3 p=vec3(v.x*ca-v.y*sa,v.x*sa+v.y*ca,v.z)+aP.xyz; vN=vec3(aN.x*ca-aN.y*sa,aN.x*sa+aN.y*ca,aN.z); float r=aP.w; vR=r; vL=aV;
  vC=r<.3?vec3(.96,.94,.90):r<.55?vec3(.90,.80,.68):r<.75?vec3(.82,.56,.43):r<.9?vec3(.72,.80,.86):vec3(.98,.98,.98); gl_Position=uM*vec4(p,1.); gl_Position.z-=.0006*gl_Position.w; }`;
  const FS_CAJA = COMUN + `in vec3 vN; in vec3 vC; in vec3 vL; in float vR; out vec4 o; void main(){ float d=.58+.5*max(dot(normalize(vN),vec3(-.45,-.5,.74)),0.); vec3 c=noc(vC*d); if(vN.z<.5){ float v=step(.35,fract(vL.z*5.))*step(.3,fract((vL.x+vL.y)*3.)); c=mix(c,vec3(1.,.82,.48),v*uNoche*.95); c=mix(c,c*.72,v*(1.-uNoche)*.6); } o=vec4(c,1.); }`;
  const VS_LUZ = COMUN + `layout(location=0) in vec2 aV; layout(location=1) in vec4 aP; out vec2 vU; void main(){ vU=aV; gl_Position=uM*vec4(aP.xy+aV*aP.w*solo(aP.xy),aP.z,1.); gl_Position.z-=.004*gl_Position.w; }`;
  const FS_LUZ = COMUN + `in vec2 vU; out vec4 o; void main(){ float k=max(0.,1.-length(vU)); o=vec4(vec3(1.,.76,.40)*k*k*.75*uNoche,1.); }`;

  const CAJA = (() => { const v = [], f = [[[-1, -1, 0], [1, -1, 0], [1, -1, 1], [-1, -1, 1], [0, -1, 0]], [[1, 1, 0], [-1, 1, 0], [-1, 1, 1], [1, 1, 1], [0, 1, 0]], [[1, -1, 0], [1, 1, 0], [1, 1, 1], [1, -1, 1], [1, 0, 0]], [[-1, 1, 0], [-1, -1, 0], [-1, -1, 1], [-1, 1, 1], [-1, 0, 0]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]]]; for (const [a, b, c, d, n] of f) for (const p of [a, b, c, a, c, d]) v.push(p[0] / 2, p[1] / 2, p[2], ...n); return new Float32Array(v); })();

  function crear(cont, T, op) {
    const cv = document.createElement("canvas"); cv.className = "m3d-gl"; cv.tabIndex = 0; cv.setAttribute("role", "application"); cv.setAttribute("aria-label", `Mapa en 3D de ${op.nombre}. Flechas para mover, más y menos para acercar, Q y E para girar. Las zonas también se eligen desde la lista.`);
    const tx = document.createElement("canvas"); tx.className = "m3d-txt"; tx.setAttribute("aria-hidden", "true");
    const pines = document.createElement("div"); pines.className = "m3d-pines"; cont.append(cv, tx, pines);
    const gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
    if (!gl) { cv.remove(); tx.remove(); pines.remove(); return null; }
    const g2 = tx.getContext("2d"), nac = T.w > 1000, NZ = T.zonas.length, U1 = T.w / 1000; // unidad de tamaño de los objetos

    // ---------- datos ----------
    const alt = new Int16Array(Uint8Array.from(atob(T.alt), c => c.charCodeAt(0)).buffer), { nx, ny } = T, kz = T.exa / 1000;
    const kx = (x, y) => [x / T.esc - T.w / 2, y / T.esc - T.h / 2];
    function z(x, y) { // altura del terreno sobre la misma malla que se dibuja
      const fx = Math.max(0, Math.min(nx - 1.001, (x / T.w + .5) * (nx - 1))), fy = Math.max(0, Math.min(ny - 1.001, (.5 - y / T.h) * (ny - 1))), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, q = j * nx + i;
      const a = alt[q], b = alt[q + 1], c = alt[q + nx], d = alt[q + nx + 1]; return (u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v)) * kz; }
    const abrir = p => { const o = []; let x = 0, y = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; y += p[i + 1]; o.push(kx(x, y)); } return o; };
    const zonas = T.zonas.map(q => { const partes = q.p.map(p => p.map(abrir)), [x, y] = kx(q.x, q.y); let b = [1e9, 1e9, -1e9, -1e9]; for (const [px, py] of partes[0][0]) b = [Math.min(b[0], px), Math.min(b[1], py), Math.max(b[2], px), Math.max(b[3], py)]; const total = [1e9, 1e9, -1e9, -1e9]; for (const p of partes) for (const [px, py] of p[0]) { total[0] = Math.min(total[0], px); total[1] = Math.min(total[1], py); total[2] = Math.max(total[2], px); total[3] = Math.max(total[3], py); } return { id: q.id, x, y, km2: q.km2, partes, caja: q.id === "tdf" ? total : b, total }; });
    const todo = zonas.reduce((a, q) => { for (const p of q.partes) for (const [x, y] of p[0]) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; return a; }, [1e9, 1e9, -1e9, -1e9]);
    const paso = T.w / nx * .9;
    function cinta(dst, l) { for (let i = 0; i < l.length - 1; i++) { const [x0, y0] = l[i], [x1, y1] = l[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / paso)); let a = [x0, y0, z(x0, y0)]; for (let k = 1; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, b = [x, y, z(x, y)]; for (const [e, s] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) dst.push(...a, ...b, e, s); a = b; } } }
    const D = { rios: [[], []], rutas: [[], [], [], []], borde: [] };
    const nombresRio = []; T.rios.forEach(([n, km, p], i) => { const l = abrir(p); cinta(D.rios[i < T.rios.length * .22 ? 0 : 1], l); const m = l[l.length >> 1]; if (n && nombresRio.length < 26 && !nombresRio.some(q => q.n === n && Math.hypot(q.x - m[0], q.y - m[1]) < T.w * .3)) nombresRio.push({ n, x: m[0], y: m[1] }); });
    const vias = []; for (const [c, p] of T.rutas) { const l = abrir(p); cinta(D.rutas[c], l); if (c < 2) { const s = [0]; for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); if (s[s.length - 1] > T.w * .02) vias.push({ l, s, L: s[s.length - 1] }); } }
    for (const q of zonas) { const v = []; for (const p of q.partes) for (const r of p) cinta(v, r); D.borde.push(new Float32Array(v)); }
    // ciudades: manojos de edificios según la población
    const ciudades = T.ciudades.map(([n, x, y, pob, zn, cap], i) => { const [a, b] = kx(x, y); return { n, x: a, y: b, pob, zona: zn, cap, z: z(a, b), r: (nac ? 7 + Math.sqrt(pob / 1e6) * 24 : .9 + Math.sqrt(pob / 1e5) * 2.7) * (n === "Buenos Aires" ? 1.5 : 1), i }; });
    const cajas = [], luces = [];
    for (const c of ciudades) { const r = azar(c.i * 97 + 13), n = Math.round(nac ? 12 + Math.sqrt(c.pob / 1e6) * 85 : 7 + Math.sqrt(c.pob / 1e5) * 90), t = nac ? 1 : .11; luces.push(c.x, c.y, c.z, c.r * 2.1);
      for (let k = 0; k < n; k++) { const q = Math.sqrt(r()), an = r() * 6.283, x = c.x + Math.cos(an) * q * c.r, y = c.y + Math.sin(an) * q * c.r, cen = 1 - q; cajas.push(x, y, z(x, y), r(), (2 + r() * 2.2) * t, (2 + r() * 2.2) * t, (2.2 + r() * 3 + cen * cen * (6 + Math.sqrt(c.pob / 1e6) * (nac ? 22 : 60)) * (.3 + r())) * t, r() < .8 ? .3 : r() * 3); } }
    const NCAJAS = cajas.length / 8, NAUTOS = vias.length ? (nac ? 60 : 70) : 0, autos = new Float32Array(NAUTOS * 8), ra = azar(5);
    const tot = vias.reduce((a, v) => a + v.L, 0), flota = Array.from({ length: NAUTOS }, () => { let k = ra() * tot, i = 0; while (i < vias.length - 1 && (k -= vias[i].L) > 0) i++; return { v: vias[i], t: ra(), s: (ra() < .5 ? -1 : 1) * (.7 + ra() * .6) }; });
    function moverAutos(dt) { flota.forEach((a, i) => { const { l, s, L } = a.v; a.t += a.s * dt * T.w * .006 / L; if (a.t > 1) { a.t = 1; a.s = -a.s; } if (a.t < 0) { a.t = 0; a.s = -a.s; } const d = a.t * L; let j = 1; while (j < s.length - 1 && s[j] < d) j++; const f = (d - s[j - 1]) / Math.max(.001, s[j] - s[j - 1]), p = l[j - 1], q = l[j], x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f, t = U1 * (nac ? 1.5 : 1.7); autos.set([x, y, z(x, y), i % 3 ? .95 : .7, 3.1 * t, 1.3 * t, 1.3 * t, Math.atan2(q[1] - p[1], q[0] - p[0])], i * 8); }); }

    // ---------- GL ----------
    let P = {}, B = {}, perdido = false, vivo = true, sucio = true, capaLista = false; const imagen = new Image();
    const buf = (d, uso) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, uso || gl.STATIC_DRAW); return b; };
    function prog(n, vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(n + ": " + gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(n + ": " + gl.getProgramInfoLog(p)); const u = {}; P[n] = { p, u: k => k in u ? u[k] : u[k] = gl.getUniformLocation(p, k) }; }
    function vao(partes, ind) { const v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [b, l, tam, pasoB, off, div] of partes) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, gl.FLOAT, false, pasoB * 4, off * 4); if (div) gl.vertexAttribDivisor(l, 1); } if (ind) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ind); gl.bindVertexArray(null); return v; }
    const tira = d => { const f = d instanceof Float32Array ? d : new Float32Array(d), b = buf(f); return { v: vao([[b, 0, 3, 8, 0], [b, 1, 3, 8, 3], [b, 2, 2, 8, 6]]), n: f.length / 8 }; };
    const capa = document.createElement("canvas"); capa.width = nac ? 1024 : 1000; capa.height = Math.round(capa.width * T.h / T.w); const gc = capa.getContext("2d");
    const masc = document.createElement("canvas"); masc.width = masc.height = 1024; const gm = masc.getContext("2d"); let cajaM = [0, 0, 1, 1];
    const caminos = zonas.map(q => { const p = new Path2D(), k = capa.width / T.w; for (const a of q.partes) for (const r of a) { r.forEach(([x, y], i) => p[i ? "lineTo" : "moveTo"]((x + T.w / 2) * k, (T.h / 2 - y) * k)); p.closePath(); } return p; });
    function textura(img, unidad) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, t); if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([150, 165, 110, 255])); if (img) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, img ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
    function preparar() {
      P = {}; prog("suelo", VS_SUELO, FS_SUELO); prog("cinta", VS_CINTA, FS_CINTA); prog("caja", VS_CAJA, FS_CAJA); prog("luz", VS_LUZ, FS_LUZ);
      const v = new Float32Array(nx * ny * 3); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v.set([(i / (nx - 1) - .5) * T.w, (.5 - j / (ny - 1)) * T.h, alt[j * nx + i] * kz], (j * nx + i) * 3);
      const ix = new Uint32Array((nx - 1) * (ny - 1) * 6); let k = 0; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = j * nx + i; ix.set([q, q + nx, q + 1, q + 1, q + nx, q + nx + 1], k); k += 6; }
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); B.suelo = { v: vao([[buf(v), 0, 3, 3, 0]], ib), n: k };
      B.rios = D.rios.map(tira); B.rutas = D.rutas.map(tira); B.borde = D.borde.map(tira);
      const c = buf(CAJA), cc = buf(new Float32Array(cajas)); B.autosB = buf(autos, gl.DYNAMIC_DRAW); const inst = b => vao([[c, 0, 3, 6, 0], [c, 1, 3, 6, 3], [b, 2, 4, 8, 0, 1], [b, 3, 4, 8, 4, 1]]); B.cajas = inst(cc); B.autos = inst(B.autosB);
      B.luz = vao([[buf(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1])), 0, 2, 2, 0], [buf(new Float32Array(luces)), 1, 4, 4, 0, 1]]);
      B.tex = textura(imagen.complete && imagen.naturalWidth ? imagen : null, 0); capaLista = false;
    }
    imagen.onload = () => { if (vivo && !gl.isContextLost()) { gl.deleteTexture(B.tex); B.tex = textura(imagen, 0); sucio = true; } };
    imagen.src = "data:image/webp;base64," + T.tex;

    // ---------- estado ----------
    let colores = zonas.map(() => null), sel = -1, solo = 0, noche = 0, nocheObj = 0, rotulos = null, marcas = [], W = 0, H = 0, dpr = 1, M = null, vuelo = null, tiempo = 0;
    const cam = { x: 0, y: 0, d: T.h * 1.4, g: 0, p: 62 * RAD }, LIM = nac ? [40, 7500] : [22, 1150];
    function pintarCapa() {
      gc.clearRect(0, 0, capa.width, capa.height);
      zonas.forEach((q, i) => { const c = colores[i]; if (c) { gc.fillStyle = `rgba(${c.slice(0, 3).map(v => Math.round(v * 255)).join(",")},${c[3]})`; gc.fill(caminos[i], "evenodd"); } });
      if (sel >= 0) { const q = zonas[sel], m = Math.max(q.total[2] - q.total[0], q.total[3] - q.total[1]) * .02; cajaM = [q.total[0] - m, q.total[1] - m, q.total[2] + m, q.total[3] + m]; gm.clearRect(0, 0, 1024, 1024); gm.fillStyle = "#fff"; gm.beginPath();
        for (const a of q.partes) for (const r of a) { r.forEach(([x, y], i) => gm[i ? "lineTo" : "moveTo"]((x - cajaM[0]) / (cajaM[2] - cajaM[0]) * 1024, (cajaM[3] - y) / (cajaM[3] - cajaM[1]) * 1024)); gm.closePath(); } gm.fill("evenodd"); if (B.masc) gl.deleteTexture(B.masc); B.masc = textura(masc, 2); } else if (!B.masc) B.masc = textura(null, 2);
      if (B.capa) gl.deleteTexture(B.capa); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); B.capa = textura(capa, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); capaLista = true;
    }
    function matrizDe(c, asp) { const cp = Math.cos(c.p), sp = Math.sin(c.p), f = [Math.sin(c.g) * cp, Math.cos(c.g) * cp, -sp], e = [c.x - f[0] * c.d, c.y - f[1] * c.d, -f[2] * c.d], s = [Math.cos(c.g), -Math.sin(c.g), 0], u = [Math.sin(c.g) * sp, Math.cos(c.g) * sp, cp], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      return { e, f, s, u, m: mul(persp(asp, Math.max(c.d * .06, .5), c.d * 4 + T.h * 2), new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dt(s, e), -dt(u, e), dt(f, e), 1])) }; }
    function matriz() { cam.p = Math.max(24 * RAD, Math.min(88 * RAD, cam.p)); cam.d = Math.max(LIM[0], Math.min(LIM[1], cam.d)); cam.x = Math.max(todo[0], Math.min(todo[2], cam.x)); cam.y = Math.max(todo[1], Math.min(todo[3], cam.y)); const q = matrizDe(cam, W / H); M = q; }
    const pant = (x, y, h) => { const m = M.m, w = m[3] * x + m[7] * y + m[11] * h + m[15]; return w <= 0 ? null : [(m[0] * x + m[4] * y + m[8] * h + m[12]) / w * W / 2 + W / 2, H / 2 - (m[1] * x + m[5] * y + m[9] * h + m[13]) / w * H / 2]; };
    function suelo(px, py) { const t = Math.tan(FOV / 2), a = (px / W * 2 - 1) * t * W / H, b = (1 - py / H * 2) * t, d = [0, 1, 2].map(i => M.f[i] + M.s[i] * a + M.u[i] * b); if (d[2] > -.02) return null; let h = 0, x, y; for (let i = 0; i < 8; i++) { const k = (h - M.e[2]) / d[2]; x = M.e[0] + d[0] * k; y = M.e[1] + d[1] * k; h = h * .4 + z(x, y) * .6; } return [x, y]; }
    // distancia y centro para que una caja entre justo en la pantalla con la inclinación pedida
    function encuadre(b, p, margen) { const asp = W / H || 1, c = { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, g: 0, p, d: 1 }, pts = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]; let lo = LIM[0], hi = LIM[1];
      for (let i = 0; i < 22; i++) { c.d = Math.sqrt(lo * hi); c.y = (b[1] + b[3]) / 2; let arr = -9, aba = 9, ok = true, atras = false; for (let r = 0; r < 4; r++) { const { m } = matrizDe(c, asp); arr = -9; aba = 9; for (const [x, y] of pts) { const w = m[3] * x + m[7] * y + m[15]; if (w <= c.d * .05) { ok = false; atras = true; continue; } const Y = (m[1] * x + m[5] * y + m[13]) / w; arr = Math.max(arr, Y); aba = Math.min(aba, Y); if (Math.abs(m[0] * x + m[4] * y + m[12]) / w > margen) ok = false; } if (atras) break; if (r < 3) { c.y += (arr + aba) / 2 * c.d * Math.tan(FOV / 2) / Math.sin(p); ok = true; } } if (arr - aba > margen * 2) ok = false; if (ok) hi = c.d; else lo = c.d; } c.d = hi; return c; }

    // ---------- dibujo ----------
    function usar(n) { const q = P[n]; gl.useProgram(q.p); gl.uniformMatrix4fv(q.u("uM"), false, M.m); gl.uniform1f(q.u("uNoche"), noche); gl.uniform1f(q.u("uT"), tiempo); gl.uniform2f(q.u("uTam"), T.w, T.h); gl.uniform2f(q.u("uPan"), W / 2, H / 2); gl.uniform1f(q.u("uSolo"), solo); gl.uniform4fv(q.u("uCajaM"), cajaM); gl.uniform1i(q.u("uMasc"), 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, B.masc); return q; }
    function pintar() {
      if (!capaLista) pintarCapa(); const fondo = [.70, .80, .87].map((v, i) => v + ([.035, .055, .10][i] - v) * noche);
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...fondo, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      let q = usar("suelo"); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, B.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.capa); gl.uniform1i(q.u("uTex"), 0); gl.uniform1i(q.u("uCapa"), 1); gl.uniform3fv(q.u("uFondo"), fondo); gl.bindVertexArray(B.suelo.v); gl.drawElements(gl.TRIANGLES, B.suelo.n, gl.UNSIGNED_INT, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); q = usar("cinta");
      const cerca = Math.max(.75, Math.min(2.6, T.h * .55 / cam.d)) * Math.min(1.15, .55 + W / 1500), linea = (b, a, c, s = .0016, br = 0, tenue = 0) => { if (!b.n) return; gl.uniform1f(q.u("uTenue"), tenue); gl.uniform1f(q.u("uAncho"), a); gl.uniform1f(q.u("uSube"), s); gl.uniform1f(q.u("uBrillo"), br); gl.uniform4fv(q.u("uCol"), c); gl.bindVertexArray(b.v); gl.drawArrays(gl.TRIANGLES, 0, b.n); };
      linea(B.rios[1], .9 * cerca, [.27, .52, .66, .85]); linea(B.rios[0], 1.6 * cerca, [.27, .53, .69, 1]);
      if (B.rutas[2].n && cam.d < 420) linea(B.rutas[2], .7 * cerca, [.97, .95, .88, .85]); if (B.rutas[3].n && cam.d < 420) linea(B.rutas[3], .6 * cerca, [.22, .2, .2, .7]);
      if (B.rutas[1].n) { linea(B.rutas[1], 1.5 * cerca, [.35, .30, .24, .6]); linea(B.rutas[1], .95 * cerca, [.99, .93, .70, 1]); }
      linea(B.rutas[0], 2 * cerca, [.33, .22, .14, .7], .0018, noche * .5); linea(B.rutas[0], 1.2 * cerca, [.98, .72, .33, 1], .002, noche * .75);
      for (const b of B.borde) linea(b, 2.5 * Math.min(1.4, cerca), [.10, .15, .25, .55], .0022, 0, .12); for (const b of B.borde) linea(b, 1.25 * Math.min(1.4, cerca), [1, 1, 1, .95], .0024, .55, .4);
      if (sel >= 0) { linea(B.borde[sel], 4.6, [.10, .10, .12, .75], .003, 0, 1); linea(B.borde[sel], 3, [1, .83, .30, 1], .0034, 1, 1); }
      gl.depthMask(true); gl.disable(gl.BLEND); q = usar("caja"); gl.uniform1f(q.u("uEsc"), nac ? Math.min(1, cam.d / (T.h * .14)) : 1); gl.bindVertexArray(B.cajas); gl.drawArraysInstanced(gl.TRIANGLES, 0, CAJA.length / 6, NCAJAS);
      if (NAUTOS && cam.d < T.h * .75) { gl.bindBuffer(gl.ARRAY_BUFFER, B.autosB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, autos); gl.uniform1f(q.u("uEsc"), Math.min(1, cam.d / (T.h * .3))); gl.bindVertexArray(B.autos); gl.drawArraysInstanced(gl.TRIANGLES, 0, CAJA.length / 6, NAUTOS); }
      if (noche > .02) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); usar("luz"); gl.bindVertexArray(B.luz); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, ciudades.length); gl.depthMask(true); gl.disable(gl.BLEND); }
      gl.bindVertexArray(null);
    }
    const lineasDe = (t, max) => { const o = []; for (const w of t.split(" ")) { const u = o[o.length - 1]; if (u && (u + " " + w).length <= max) o[o.length - 1] = u + " " + w; else o.push(w); } return o; };
    function textos() {
      g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.clearRect(0, 0, W, H); g2.textAlign = "center"; g2.textBaseline = "middle"; g2.lineJoin = "round";
      const usado = marcas.map(m => { const p = (sel < 0 || m.zona === sel) && pant(m.x, m.y, z(m.x, m.y)); if (!p) { m.el.style.display = "none"; return null; } m.el.style.display = ""; const w = m.el.offsetWidth || 36, h = m.el.offsetHeight || 36, x = p[0] - 4, y = p[1] - h; m.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; return [x, y, x + w, y + h]; }).filter(Boolean);
      const libre = b => b[0] > -20 && b[1] > -10 && b[2] < W + 20 && b[3] < H + 10 && !usado.some(u => u[0] < b[2] && u[2] > b[0] && u[1] < b[3] && u[3] > b[1]);
      const chico = W < 520, esc = (b, t, x, y, col, bor) => { g2.strokeStyle = bor; g2.lineWidth = b; g2.strokeText(t, x, y); g2.fillStyle = col; g2.fillText(t, x, y); };
      const orden = zonas.map((q, i) => i).sort((a, b) => (b === sel) - (a === sel) || zonas[b].km2 - zonas[a].km2);
      for (const i of orden) { if (sel >= 0 && i !== sel) continue; const q = zonas[i], p = pant(q.x, q.y, z(q.x, q.y)); if (!p) continue; const an = (q.caja[2] - q.caja[0]) / cam.d * H * 1.5; if (an < (chico ? 26 : 30) && i !== sel && !(q.km2 < 1000 && cam.d < T.h * .5)) { if (!rotulos || q.km2 < 1000 && nac && cam.d > T.h * .5) continue; }
        const f = i === sel ? 16 : chico ? 11.5 : 13.5, L = lineasDe(op.nombres[q.id] || q.id, chico ? 11 : 15); if (rotulos) L.push(rotulos[i]);
        g2.font = `700 ${f}px Inter, system-ui, sans-serif`; const w = Math.max(...L.map(t => g2.measureText(t).width)) + 6, h = L.length * f * 1.12 + 4; let y = p[1]; let b = [p[0] - w / 2, y - h / 2, p[0] + w / 2, y + h / 2];
        if (!libre(b) && i !== sel) { let hay = false; for (const dy of [h * .7, -h * .7, h * 1.2]) { b = [p[0] - w / 2, y + dy - h / 2, p[0] + w / 2, y + dy + h / 2]; if (libre(b)) { y += dy; hay = true; break; } } if (!hay) { if (!rotulos) continue; L.splice(0, L.length - 1); y = p[1]; b = [p[0] - 14, y - 9, p[0] + 14, y + 9]; if (!libre(b)) continue; } }
        usado.push(b); L.forEach((t, k) => { const val = rotulos && k === L.length - 1; g2.font = `${val ? 800 : 700} ${val ? f * 1.08 : f}px Inter, system-ui, sans-serif`; esc(3.6, t, p[0], y + (k - (L.length - 1) / 2) * f * 1.12, i === sel ? "#ffe07a" : "#fff", "rgba(11,20,38,.92)"); }); }
      // ciudades y ríos: aparecen al acercarse
      const lejos = cam.d / T.h; g2.font = `600 ${chico ? 10.5 : 11.5}px Inter, system-ui, sans-serif`;
      for (const c of ciudades) { if (sel >= 0 && c.zona !== zonas[sel].id) continue; if (!(c.cap ? lejos < .95 : c.pob > (nac ? 1e6 : 4e4) * lejos * 1.3) && !(c.zona === (zonas[sel] || {}).id && lejos < .7)) continue; if (lejos > .7 && op.nombres[c.zona] === c.n) continue; const p = pant(c.x, c.y, c.z); if (!p) continue; const t = (c.cap ? "★ " : "") + c.n, w = g2.measureText(t).width + 4, y = p[1] + 11; const b = [p[0] - w / 2, y - 6, p[0] + w / 2, y + 7]; if (!libre(b)) continue; usado.push(b); esc(3, t, p[0], y, "#18233a", "rgba(255,255,255,.88)"); }
      if (lejos < (nac ? .55 : .7)) { g2.font = `italic 600 ${chico ? 10 : 11}px Inter, system-ui, sans-serif`; for (const c of nombresRio) { if (sel >= 0 && zonaEn(c.x, c.y) !== sel) continue; const p = pant(c.x, c.y, z(c.x, c.y)); if (!p) continue; const w = g2.measureText(c.n).width + 4, b = [p[0] - w / 2, p[1] - 7, p[0] + w / 2, p[1] + 7]; if (!libre(b)) continue; usado.push(b); esc(3, c.n, p[0], p[1], "#1d5f86", "rgba(235,245,250,.85)"); } }
      if (nac && (sel < 0 || zonas[sel].id === "tdf")) for (const [t, lo, la] of [["Mar Argentino", .74, .56], ["Islas Malvinas (Arg.)", .572, .846]]) { const p = pant((lo - .5) * T.w, (.5 - la) * T.h, 0); if (!p) continue; g2.font = `italic 600 ${chico ? 10.5 : 12.5}px Inter, system-ui, sans-serif`; const w = g2.measureText(t).width; for (const [dx, dy] of [[0, 0], [w * .3, 0], [w * .2, T.h * .055 * H / cam.d], [w * .6, 0]]) if (libre([p[0] + dx - w / 2, p[1] + dy - 8, p[0] + dx + w / 2, p[1] + dy + 8])) { esc(3, t, p[0] + dx, p[1] + dy, "#12405f", "rgba(225,240,248,.75)"); break; } }
    }

    // ---------- cuadros ----------
    const quieto = matchMedia("(prefers-reduced-motion: reduce)"); let ant = 0, cuadros = 0, visto = 0, lento = 16, calidad = 1;
    const verTodo = () => { const alto = todo[3] - todo[1], b = todo.slice(); b[3] += alto * (nac ? .13 : .11); b[1] -= alto * (nac ? .11 : .06); if (W < 520) b[2] += (todo[2] - todo[0]) * .06; return encuadre(b, (nac ? 72 : 62) * RAD, .95); };
    function medida() { const r = cont.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2) * calidad; if (Math.abs(r.width - W) < .5 && Math.abs(r.height - H) < .5 && d === dpr) return W > 0 && H > 0; const nuevo = !W; W = r.width; H = r.height; dpr = d; for (const c of [cv, tx]) { c.width = Math.max(1, Math.round(W * dpr)); c.height = Math.max(1, Math.round(H * dpr)); c.style.width = W + "px"; c.style.height = H + "px"; } sucio = true; if (nuevo && W && H && !vuelo) Object.assign(cam, verTodo()); return W > 0 && H > 0; }
    function cuadro(t) {
      if (!vivo) return; requestAnimationFrame(cuadro); if (perdido || !cv.isConnected || document.hidden || !medida()) { ant = t; return; }
      const red = quieto.matches, mueve = vuelo || pun.size || sucio || noche !== nocheObj || solo !== (sel < 0 ? 0 : 1); if (!mueve && (red || t - visto < 33)) return;
      const dt = Math.min(.1, (t - ant) / 1000); ant = t; visto = t; sucio = false;
      if (vuelo) { vuelo.k = Math.min(1, vuelo.k + (red ? 1 : dt / vuelo.dur)); const k = vuelo.k * vuelo.k * (3 - 2 * vuelo.k); for (const c of ["x", "y", "g", "p"]) if (vuelo.a[c] != null) cam[c] = vuelo.de[c] + (vuelo.a[c] - vuelo.de[c]) * k; if (vuelo.a.d) cam.d = Math.exp(Math.log(vuelo.de.d) + (Math.log(vuelo.a.d) - Math.log(vuelo.de.d)) * k); if (vuelo.k >= 1) vuelo = null; }
      noche += Math.abs(nocheObj - noche) < .01 || red ? nocheObj - noche : (nocheObj - noche) * Math.min(1, dt * 3); { const so = sel < 0 ? 0 : 1; solo = Math.abs(so - solo) < .02 || red ? so : solo + (so - solo) * Math.min(1, dt * 6); } if (!red) { tiempo += dt; moverAutos(dt); }
      const t0 = performance.now(); matriz(); pintar(); textos(); cuadros++;
      if (cuadros > 20) { lento = lento * .92 + Math.max(dt * 1000, performance.now() - t0) * .08; if (lento > 75 && calidad > .55) { calidad *= .8; lento = 30; } } // si el equipo no da abasto se baja la resolución
    }

    // ---------- toques ----------
    const pun = new Map(); let ini = null, movio = 0; const loc = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const dentro = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
    function zonaEn(x, y, px) { // las muy chicas (la Capital) se eligen tocando cerca
      if (px) for (let i = 0; i < NZ; i++) if (zonas[i].km2 < 1000) { const p = pant(zonas[i].x, zonas[i].y, z(zonas[i].x, zonas[i].y)); if (p && Math.hypot(p[0] - px[0], p[1] - px[1]) < 13) return i; }
      return zonas.findIndex(q => q.partes.some(p => p.reduce((c, r) => c !== dentro(r, x, y), false))); }
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pun.set(e.pointerId, loc(e)); vuelo = null; if (pun.size === 1) movio = 0; ini = { der: e.button === 2 || e.shiftKey || e.ctrlKey }; cv.classList.add("agarra"); });
    cv.addEventListener("pointermove", e => { if (!pun.has(e.pointerId) || !M) return; const a = pun.get(e.pointerId), b = loc(e); movio += Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (pun.size === 1) { if (movio < 5) return; if (ini.der) { cam.g += (b[0] - a[0]) * .006; cam.p += (b[1] - a[1]) * .005; } else { const p = suelo(...a), q = suelo(...b); if (p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) < cam.d) { cam.x += p[0] - q[0]; cam.y += p[1] - q[1]; } } }
      else if (pun.size === 2) { const o = [...pun.entries()].find(x => x[0] !== e.pointerId)[1], pc = suelo((a[0] + o[0]) / 2, (a[1] + o[1]) / 2); cam.d *= Math.hypot(a[0] - o[0], a[1] - o[1]) / Math.max(10, Math.hypot(b[0] - o[0], b[1] - o[1])); let g = Math.atan2(b[1] - o[1], b[0] - o[0]) - Math.atan2(a[1] - o[1], a[0] - o[0]); if (g > Math.PI) g -= 2 * Math.PI; if (g < -Math.PI) g += 2 * Math.PI; cam.g -= g; matriz(); const p2 = suelo((b[0] + o[0]) / 2, (b[1] + o[1]) / 2); if (pc && p2 && Math.hypot(pc[0] - p2[0], pc[1] - p2[1]) < cam.d) { cam.x += pc[0] - p2[0]; cam.y += pc[1] - p2[1]; } }
      pun.set(e.pointerId, b); matriz(); sucio = true; });
    const suelta = e => { const p = pun.get(e.pointerId); pun.delete(e.pointerId); if (!pun.size) cv.classList.remove("agarra"); if (e.type === "pointerup" && p && movio < 6 && !pun.size && !ini.der && M) { const q = suelo(...p); if (q && op.alTocar) { let i = zonaEn(...q, p); for (let k = 0; i < 0 && k < 16; k++) { const a = k * Math.PI / 4, d = k < 8 ? 7 : 14, v = suelo(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d); if (v) i = zonaEn(...v); } op.alTocar(i); } } };
    cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta); cv.addEventListener("contextmenu", e => e.preventDefault());
    cv.addEventListener("wheel", e => { e.preventDefault(); if (!M) return; vuelo = null; const p = loc(e), a = suelo(...p); cam.d *= Math.exp(Math.max(-90, Math.min(90, e.deltaY)) * .0022); matriz(); const b = suelo(...p); if (a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < cam.d) { cam.x += a[0] - b[0]; cam.y += a[1] - b[1]; } sucio = true; }, { passive: false });
    cv.addEventListener("keydown", e => { const s = cam.d * .1, c = Math.cos(cam.g), n = Math.sin(cam.g), m = (a, b) => { cam.x += (a * c + b * n) * s; cam.y += (-a * n + b * c) * s; }, k = { ArrowLeft: () => m(-1, 0), ArrowRight: () => m(1, 0), ArrowUp: () => m(0, 1), ArrowDown: () => m(0, -1), "+": () => cam.d *= .8, "=": () => cam.d *= .8, "-": () => cam.d *= 1.25, q: () => cam.g -= .2, e: () => cam.g += .2 }[e.key]; if (k) { e.preventDefault(); vuelo = null; k(); sucio = true; } });
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); perdido = true; }); cv.addEventListener("webglcontextrestored", () => { B = {}; preparar(); perdido = false; sucio = true; });

    preparar(); moverAutos(0); requestAnimationFrame(cuadro);
    const api = {
      cam, T, zonas,
      ir(a, dur = 1.1) { vuelo = { k: 0, dur, de: { ...cam }, a }; sucio = true; },
      irZona(i) { const q = zonas[i]; if (!q || !medida()) return; api.ir(encuadre(q.caja, (nac ? 66 : 60) * RAD, W < 520 ? .74 : .78)); },
      irTodo() { if (medida()) api.ir(verTodo()); },
      zoom(k) { api.ir({ d: Math.max(LIM[0], Math.min(LIM[1], cam.d * k)) }, .3); }, girar(k) { api.ir({ g: cam.g + k }, .4); },
      colorear(l) { colores = l; capaLista = false; sucio = true; }, noche(v) { nocheObj = v ? 1 : 0; sucio = true; },
      elegir(i) { if (i !== sel) { sel = i; capaLista = false; sucio = true; } }, rotulos(l) { rotulos = l; sucio = true; },
      // un punto de la zona: sobre alguna de sus ciudades o cerca de su centro
      punto(i, semilla = 1) { const q = zonas[i], L = ciudades.filter(c => c.zona === q.id), r = azar(semilla * 7919 + i); r(); if (L.length && r() < .75) { const c = L[Math.floor(r() * Math.min(5, L.length))]; return [c.x, c.y]; } for (let k = 0; k < 20; k++) { const x = q.caja[0] + (q.caja[2] - q.caja[0]) * (.2 + r() * .6), y = q.caja[1] + (q.caja[3] - q.caja[1]) * (.2 + r() * .6); if (zonaEn(x, y) === i) return [x, y]; } return [q.x, q.y]; },
      marcas(l) { pines.textContent = ""; marcas = l.map(m => { const el = document.createElement("button"); el.type = "button"; el.className = "pin " + (m.clase || ""); el.innerHTML = m.html; el.title = m.titulo; el.setAttribute("aria-label", m.titulo); el.onclick = m.alTocar; pines.append(el); return { ...m, el, zona: zonaEn(m.x, m.y) }; }); sucio = true; },
      listo: () => cuadros > 2 && !vuelo && imagen.complete, pantalla: (x, y) => M && pant(x, y, z(x, y)), rendimiento: () => ({ calidad, lento, edificios: NCAJAS }),
      destruir() { vivo = false; const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); cv.remove(); tx.remove(); pines.remove(); },
    };
    return api;
  }
  // el archivo de cada territorio (1 MB) se carga recién cuando hace falta
  const espera = {};
  function cargar(id) { if (window.TERRITORIO_REAL && TERRITORIO_REAL[id]) return Promise.resolve(TERRITORIO_REAL[id]); return espera[id] = espera[id] || new Promise((ok, mal) => { const s = document.createElement("script"); s.src = `js/territorio_${id}.js`; s.onload = () => window.TERRITORIO_REAL && TERRITORIO_REAL[id] ? ok(TERRITORIO_REAL[id]) : mal(new Error("sin datos")); s.onerror = () => { delete espera[id]; mal(new Error("no se pudo cargar")); }; document.head.append(s); }); }
  return { crear, cargar };
})();
