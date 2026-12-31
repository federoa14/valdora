"""Arma js/territorio_argentina.js y js/territorio_entrerios.js (relieve, límites, ríos, rutas y ciudades para el
mapa 3D) y js/geo_limites.js (los mismos límites para los mapas planos). Datos bajados con bajar.py.
Uso: python3 tools/territorios/bajar.py /tmp/geo ; python3 tools/territorios/generar.py /tmp/geo"""
import base64, collections, io, json, math, os, re, sys, unicodedata
import numpy as np, pyarrow.parquet as pq, shapely
from PIL import Image, ImageDraw, ImageFilter
from shapely import from_wkb, transform as mover
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.ops import linemerge, unary_union
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "js")
VERSION = "2026-12-16.0"
FUENTE = f"Límites, ríos, rutas y ciudades: Overture Maps {VERSION}, © colaboradores de OpenStreetMap (ODbL). Relieve: Terrain Tiles (AWS). Suelo: © ESA WorldCover 2021 (CC BY 4.0)"
PROV = {"AR-C": "caba", "AR-B": "buenosaires", "AR-K": "catamarca", "AR-X": "cordoba", "AR-W": "corrientes", "AR-H": "chaco", "AR-U": "chubut", "AR-E": "entrerios", "AR-P": "formosa", "AR-Y": "jujuy", "AR-L": "lapampa", "AR-F": "larioja", "AR-M": "mendoza", "AR-N": "misiones", "AR-Q": "neuquen", "AR-R": "rionegro", "AR-A": "salta", "AR-J": "sanjuan", "AR-D": "sanluis", "AR-Z": "santacruz", "AR-S": "santafe", "AR-G": "santiago", "AR-T": "tucuman", "AR-V": "tdf"}
DEPTO = {"Paraná": "d30084", "Gualeguaychú": "d30056", "Concordia": "d30015", "Uruguay": "d30098", "La Paz": "d30070", "Villaguay": "d30113", "Federación": "d30028", "Nogoyá": "d30077", "Colón": "d30008", "Diamante": "d30021", "Gualeguay": "d30049", "Tala": "d30091", "Federal": "d30035", "Victoria": "d30105", "Islas del Ibicuy": "d30063", "San Salvador": "d30088", "Feliciano": "d30042"}
CAPITALES = {"Buenos Aires": "AR-C", "La Plata": "AR-B", "San Fernando del Valle de Catamarca": "AR-K", "Córdoba": "AR-X", "Corrientes": "AR-W", "Resistencia": "AR-H", "Rawson": "AR-U", "Paraná": "AR-E", "Formosa": "AR-P", "San Salvador de Jujuy": "AR-Y", "Santa Rosa": "AR-L", "La Rioja": "AR-F", "Ciudad de Mendoza": "AR-M", "Posadas": "AR-N", "Neuquén": "AR-Q", "Viedma": "AR-R", "Salta": "AR-A", "San Juan": "AR-J", "San Luis": "AR-D", "Río Gallegos": "AR-Z", "Santa Fe": "AR-S", "Santiago del Estero": "AR-G", "San Miguel de Tucumán": "AR-T", "Ushuaia": "AR-V"}
R = 6371.0
MAPAS = {
 "argentina": dict(lon0=-64, lat0=-38.5, tex=1400, malla=(230, 470), exa=20, tol=2.2, marg=130, dem="ar", lc="ar", riomin=110, tolr=2.5),
 "entrerios": dict(lon0=-59.2, lat0=-32.1, tex=1500, malla=(190, 230), exa=45, tol=.35, marg=20, dem="er", lc="er", riomin=22, tolr=.35)}

def proyector(lon0, lat0):
    """Mercator transversal esférica, en km"""
    f0 = math.radians(lat0)
    def ida(a):
        a = np.asarray(a, float); lam = np.radians(a[:, 0] - lon0); phi = np.radians(a[:, 1]); B = np.cos(phi) * np.sin(lam)
        return np.column_stack([R * np.arctanh(B), R * (np.arctan2(np.tan(phi), np.cos(lam)) - f0)])
    def vuelta(x, y):
        D = y / R + f0; return lon0 + np.degrees(np.arctan2(np.sinh(x / R), np.cos(D))), np.degrees(np.arcsin(np.sin(D) / np.cosh(x / R)))
    return ida, vuelta
def polis(g):
    if g.is_empty: return []
    return [g] if g.geom_type == "Polygon" else [p for p in getattr(g, "geoms", []) for p in polis(p)]
def lineas(g):
    if g.is_empty: return []
    return [g] if g.geom_type == "LineString" else [q for p in getattr(g, "geoms", []) for q in lineas(p)]
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def leer(t, cols, f=None): return pq.read_table(f"{SRC}/{t}.parquet", columns=cols, filters=f).to_pylist()

def muestra(o, fx, fy):
    """bilineal sobre un raster"""
    h, w = o.shape; fx = np.clip(fx, 0, w - 1.001); fy = np.clip(fy, 0, h - 1.001); i = fx.astype(int); j = fy.astype(int); u = fx - i; v = fy - j
    return (o[j, i] * (1 - u) + o[j, i + 1] * u) * (1 - v) + (o[j + 1, i] * (1 - u) + o[j + 1, i + 1] * u) * v
def altura(n, lon, lat):
    d = DEM[n]; z = 2.0 ** d["z"]; r = np.radians(lat)
    return muestra(d["o"], ((lon + 180) / 360 * z - d["X0"]) * 256 - .5, ((1 - np.arcsinh(np.tan(r)) / math.pi) / 2 * z - d["Y0"]) * 256 - .5)
def suelo(n, lon, lat):
    d = LC[n]; x1, y1, x2, y2 = d["b"]; o = d["o"]; h, w = o.shape
    return o[np.clip(((y2 - lat) / (y2 - y1) * h).astype(int), 0, h - 1), np.clip(((lon - x1) / (x2 - x1) * w).astype(int), 0, w - 1)]
DEM = {}; LC = {}
for n in ("ar", "er"):
    q = np.load(f"{SRC}/dem_{n}.npz"); DEM[n] = {k: q[k] for k in q.files}; DEM[n]["z"] = float(DEM[n]["z"])
    q = np.load(f"{SRC}/lc_{n}.npz"); LC[n] = {k: q[k] for k in q.files}
# colores del suelo según ESA WorldCover
COL = {0: (128, 172, 190), 10: (78, 118, 62), 20: (150, 145, 96), 30: (163, 172, 103), 40: (190, 184, 112), 50: (150, 140, 132), 60: (196, 176, 140), 70: (244, 248, 252), 80: (92, 146, 172), 90: (112, 146, 104), 95: (92, 130, 92), 100: (170, 168, 130)}
TABLA = np.zeros((256, 3), np.float32)
for k, v in COL.items(): TABLA[k] = v

areas = leer("areas", ["names", "subtype", "class", "region", "geometry"])
divs = leer("divs", ["names", "subtype", "class", "population", "region", "geometry"], [("subtype", "=", "locality")])
agua = leer("rios", ["names", "class", "geometry"]); segs = leer("seg", ["names", "subtype", "class", "routes", "geometry"])
norm = lambda s: re.sub(r"[^a-z]", "", unicodedata.normalize("NFD", s.lower()))
malv = from_wkb(max((r for r in leer("fk", ["subtype", "class", "geometry"]) if r["subtype"] == "dependency" and r["class"] == "land"), key=lambda r: len(r["geometry"]))["geometry"])
planos = {}

def generar(nom):
    M = MAPAS[nom]; ida, vuelta = proyector(M["lon0"], M["lat0"]); nac = nom == "argentina"
    P = lambda g: shapely.make_valid(mover(g, ida))
    # zonas: límites reales, simplificados todos juntos para que los bordes compartidos sigan coincidiendo
    ids, gs = [], []
    if nac:
        for r in areas:
            if r["subtype"] == "region" and r["class"] == "land": ids.append(PROV[r["region"]]); gs.append(from_wkb(r["geometry"]))
        i = ids.index("tdf"); gs[i] = unary_union([gs[i], malv])
    else:
        for r in areas:
            if r["subtype"] == "county" and r["region"] == "AR-E": ids.append(DEPTO[r["names"]["primary"].replace("Departamento ", "")]); gs.append(from_wkb(r["geometry"]))
    assert len(set(ids)) == (24 if nac else 17), ids
    gs = [P(g) for g in gs]
    fino = [MultiPolygon([p for p in polis(g) if p.area > (25 if nac else .5)]) for g in shapely.coverage_simplify(np.array([MultiPolygon(polis(g)) for g in gs], object), M["tol"])]
    todo = unary_union(gs).buffer(M["tol"]); x1, y1, x2, y2 = todo.bounds; m = M["marg"]; x1 -= m; x2 += m; y1 -= m; y2 += m
    W, H = x2 - x1, y2 - y1; caja = box(x1, y1, x2, y2); tw = M["tex"]; th = round(tw * H / W)
    print(nom, "km", round(W), round(H), "textura", tw, th)
    # textura del suelo con relieve sombreado
    k = 2; X, Y = np.meshgrid(x1 + (np.arange(tw * k) + .5) / (tw * k) * W, y2 - (np.arange(th * k) + .5) / (th * k) * H); lon, lat = vuelta(X, Y)
    a = altura(M["dem"], lon, lat); c = suelo(M["lc"], lon, lat)
    if not nac: c = np.where(c == 0, 80, c)
    col = TABLA[c]
    km = W / (tw * k); gy, gx = np.gradient(np.where(a < 0, 0, a), km * 1000); f = 5 if nac else 8
    n = np.sqrt((gx * f) ** 2 + (gy * f) ** 2 + 1); luz = (-gx * f * -.55 - gy * f * .55 * -1 + .63) / n  # luz desde el noroeste
    luz = np.clip(.42 + luz * .92, .45, 1.45)[..., None]
    mar = ((c == 0) & (a <= 2)) | ((c == 80) & (a < -3))
    if not nac: mar[:] = False
    prof = np.clip(-a / 4200, 0, 1)[..., None]
    if nac:
        alto = np.clip((a - 2800) / 2600, 0, 1)[..., None]; col = col * (1 - alto * .45) + np.array([214, 206, 196]) * alto * .45
    col = np.where(mar[..., None], np.array([122, 176, 196]) * (1 - prof) + np.array([44, 96, 134]) * prof, col * np.where((c == 80)[..., None], 1, luz))
    im = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).resize((tw, th), Image.LANCZOS)
    # fuera del territorio: más pálido y gris
    px = lambda g, d=1: [tuple(q) for q in np.column_stack([(np.asarray(g.coords)[:, 0] - x1) / W * tw * d, (y2 - np.asarray(g.coords)[:, 1]) / H * th * d])]
    ms = Image.new("L", (tw, th), 0); dr = ImageDraw.Draw(ms)
    for g in fino:
        for p in polis(g):
            dr.polygon(px(p.exterior), fill=255)
            for h in p.interiors: dr.polygon(px(h), fill=0)
    mk = np.asarray(ms.filter(ImageFilter.GaussianBlur(1)), np.float32)[..., None] / 255
    A = np.asarray(im, np.float32); gr = A.mean(axis=2, keepdims=True); marp = np.asarray(Image.fromarray((mar * 255).astype(np.uint8)).resize((tw, th), Image.BOX), np.float32)[..., None] / 255
    agp = np.asarray(Image.fromarray(((c == 80) * 255).astype(np.uint8)).resize((tw, th), Image.BOX), np.float32)[..., None] / 255
    fu = np.maximum(mk, np.maximum(marp, agp)); A = A * fu + ((A * .35 + gr * .65) * .55 + np.array([198, 200, 196]) * .45) * (1 - fu)
    bio = io.BytesIO(); Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).save(bio, "WEBP", quality=78, method=6)
    # malla de alturas en metros
    nx, ny = M["malla"]; X, Y = np.meshgrid(np.linspace(x1, x2, nx), np.linspace(y2, y1, ny)); lon, lat = vuelta(X, Y); alt = np.zeros_like(X)
    for ox in (-.3, 0, .3):
        for oy in (-.3, 0, .3):
            lo, la = vuelta(X + ox * W / nx, Y + oy * H / ny); alt += np.maximum(altura(M["dem"], lo, la), 0) / 9
    # coordenadas de los vectores en enteros: 1 unidad = W/20000 km
    esc = 20000 / W; ent = lambda c: np.round((np.asarray(c)[:, :2] - [x1, y1]) * esc).astype(int)
    def cod(l): e = ent(l); return [int(v) for v in np.concatenate([e[:1], np.diff(e, axis=0)]).ravel()]
    zonas = []; pl = []
    W2 = 420 if nac else 430; s = W2 / (todo.bounds[2] - todo.bounds[0]); bx, by = todo.bounds[0], todo.bounds[3]; d1 = 1
    for i, g in zip(ids, fino):
        ps = sorted(polis(g), key=lambda p: -p.area); c0 = shapely.maximum_inscribed_circle(ps[0], tolerance=2).coords[0] if ps[0].area > 1 else ps[0].centroid.coords[0]
        real = gs[ids.index(i)]
        zonas.append(dict(id=i, x=round((c0[0] - x1) * esc), y=round((c0[1] - y1) * esc), km2=round(real.area), p=[[cod(r.coords) for r in [p.exterior, *p.interiors]] for p in ps]))
        d = "".join("M" + " ".join(f"{(x - bx) * s:.1f} {(by - y) * s:.1f}" for x, y in r.coords[:-1]) + "Z" for p in ps for r in [p.exterior, *p.interiors])
        pl.append((i, d.replace(".0 ", " ").replace(".0Z", "Z"), round((c0[0] - bx) * s), round((by - c0[1]) * s)))
    planos[nom] = dict(w=W2, h=math.ceil((todo.bounds[3] - todo.bounds[1]) * s), z={i: [d, x, y] for i, d, x, y in pl})
    # ríos: se juntan los tramos con el mismo nombre
    por = collections.defaultdict(list); dentro = todo.buffer(3 if nac else 1); shapely.prepare(dentro)
    for r in agua:
        nb = (r["names"] or {}).get("primary")
        if r["class"] not in ("river", "stream") or not nb: continue
        g = from_wkb(r["geometry"])
        if "Line" not in g.geom_type: continue
        g = P(g)
        if dentro.intersects(g): por[nb] += lineas(g.intersection(dentro))
    rios = []
    for nb, L in por.items():
        u = linemerge(L) if len(L) > 1 else L[0]
        for l in lineas(u):
            if l.length > M["riomin"]: rios.append((l.length, nb, l.simplify(M["tolr"])))
    rios.sort(key=lambda r: -r[0]); print("rios", len(rios), [(round(r[0]), r[1]) for r in rios[:14]])
    # rutas
    CL = {"motorway": 0, "trunk": 0, "primary": 1, "secondary": 2}; gr = collections.defaultdict(list)
    for r in segs:
        riel = r["subtype"] == "rail"
        if nac and (riel or r["class"] not in ("motorway", "trunk")): continue
        g = mover(from_wkb(r["geometry"]), ida)
        if not dentro.intersects(g): continue
        ref = next((q["ref"] for q in (r["routes"] or []) if q["ref"]), "") if not riel else ""
        gr[3 if riel else CL[r["class"]]].append(g)
    rutas = []
    for c_, L in gr.items():
        # las dos manos de una autopista quedan como una sola línea
        u = shapely.line_merge(unary_union([l for l in L]));
        for l in lineas(u):
            if l.length > (6 if nac else 1.2): rutas.append((c_, l.simplify(M["tolr"])))
    print("rutas", collections.Counter(r[0] for r in rutas), sum(len(r[1].coords) for r in rutas))
    # ciudades
    cs = {}; reg = shapely.prepare
    for r in divs:
        nb = r["names"]["primary"]; pop = r["population"] or 0; cap = CAPITALES.get(nb) == r["region"]
        if nac:
            if not (cap or pop >= 60000): continue
            if r["region"] == "AR-B" and not cap and nb not in ("Mar del Plata", "Bahía Blanca", "Tandil", "Olavarría", "Junín", "Pergamino", "San Nicolás de los Arroyos", "Necochea"): continue
        elif r["region"] != "AR-E" or pop < 1500: continue
        q = ida([from_wkb(r["geometry"]).coords[0]])[0]; z = next((i for i, g in zip(ids, gs) if g.distance(Point(q)) < .6), None)
        if z is None: continue
        k_ = (nb, z)
        if k_ in cs and cs[k_][3] >= pop: continue
        cs[k_] = [nb, round((q[0] - x1) * esc), round((q[1] - y1) * esc), pop, z, 1 if (cap and nac) or (not nac and nb == "Paraná") else 0]
    cs = sorted(cs.values(), key=lambda c: -c[3]); print("ciudades", len(cs), "capitales", sum(c[5] for c in cs))
    if nac: q = ida([(-57.85, -51.695)])[0]; cs.append(["Puerto Argentino", round((q[0] - x1) * esc), round((q[1] - y1) * esc), 2500, "tdf", 0])
    D = dict(id=nom, w=round(W, 1), h=round(H, 1), esc=round(esc, 4), exa=M["exa"], nx=nx, ny=ny, alt=b64(np.round(alt).astype("<i2")), tex=base64.b64encode(bio.getvalue()).decode(), zonas=zonas, rios=[[r[1], round(r[0]), cod(r[2].coords)] for r in rios], rutas=[[c_, cod(l.coords)] for c_, l in rutas], ciudades=cs, fuente=FUENTE + (". Sin el sector antártico" if nac else ""))
    t = f"// Territorio de {nom} para el mapa 3D (generado por tools/territorios/generar.py). No editar a mano.\n(window.TERRITORIO_REAL = window.TERRITORIO_REAL || {{}}).{nom} = " + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";\n"
    open(f"{OUT}/territorio_{nom}.js", "w").write(t); print("KB", len(t) // 1024, "tex", len(bio.getvalue()) // 1024, "zonas", sum(len(json.dumps(z)) for z in zonas) // 1024, "rios", len(json.dumps(D["rios"])) // 1024, "rutas", len(json.dumps(D["rutas"])) // 1024)
for n in sys.argv[2:] or MAPAS: 
    generar(n); json.dump(planos[n], open(f"{SRC}/plano_{n}.json", "w"))
if all(os.path.exists(f"{SRC}/plano_{n}.json") for n in MAPAS):
    planos = {n: json.load(open(f"{SRC}/plano_{n}.json")) for n in MAPAS}
    open(f"{OUT}/geo_limites.js", "w").write("// Límites reales de provincias y de departamentos de Entre Ríos (generado por tools/territorios/generar.py). No editar a mano.\n// " + FUENTE.split(". Relieve")[0] + "\nconst GEO_LIMITES = " + json.dumps(planos, separators=(",", ":")) + ";\n(function () {\n  const poner = (lista, L) => { for (const d of lista) { const z = L.z[d.id]; if (z) { d.path = z[0]; d.cx = z[1]; d.cy = z[2]; } } };\n  const N = GEO_AR.nacion, E = GEO_AR.deptos.entrerios;\n  N.w = GEO_LIMITES.argentina.w; N.h = GEO_LIMITES.argentina.h; poner(N.provincias, GEO_LIMITES.argentina);\n  E.w = GEO_LIMITES.entrerios.w; E.h = GEO_LIMITES.entrerios.h; poner(E.deptos, GEO_LIMITES.entrerios);\n})();\n")
    print("planos KB", os.path.getsize(f"{OUT}/geo_limites.js") // 1024, {k: (v["w"], v["h"]) for k, v in planos.items()})
