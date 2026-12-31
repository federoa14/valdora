"""Arma js/ciudad_<id>.js (calles, construcciones, agua, verde y barrios) a partir de los datos bajados con bajar.py."""
import base64, collections, json, math, os, re, sys
import mapbox_earcut as earcut, numpy as np, pyarrow.parquet as pq
from shapely import STRtree, from_wkb
from shapely.geometry import Point, Polygon, box
from shapely import transform as mover
from shapely.ops import polygonize, unary_union
from bajar import CAJAS, VERSION
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "js")
# Barrios: id, nombre, perfil electoral, semillas (lon, lat) tomadas de barrios reales de OpenStreetMap. Las zonas se
# arman juntando las manzanas más cercanas a cada semilla: los límites siguen las calles, pero no son los oficiales.
BARRIOS = {
 "gualeguaychu": [
  ("Centro", "capital", [(-58.513, -33.0097), (-58.5195, -33.011)]),
  ("Puerto y Costanera", "capital", [(-58.5065, -33.0125), (-58.505, -33.008)]),
  ("Pueblo Nuevo", "conurbano", [(-58.5115, -33.0225), (-58.5097, -33.0245)]),
  ("San Martín y Franco", "conurbano", [(-58.5115, -33.0045), (-58.5085, -33.001), (-58.5046, -33.003)]),
  ("Suburbio Sur", "norte", [(-58.5403, -33.0255), (-58.5403, -33.0309), (-58.5376, -33.0346)]),
  ("Barrio Oeste y 348", "norte", [(-58.547, -33.0094), (-58.5459, -33.0134), (-58.5512, -33.007)]),
  ("Las Victorias y Florida", "agro", [(-58.562, -33.01), (-58.56, -33.014)]),
  ("Villa María y Cover", "conurbano", [(-58.5214, -33.0247), (-58.5179, -33.0274)]),
  ("Munilla", "norte", [(-58.510, -33.0172), (-58.515, -33.0175)]),
  ("Hospital y Rocamora", "conurbano", [(-58.5328, -33.0083), (-58.5322, -33.0134), (-58.5293, -33.0148), (-58.5248, -33.0126)]),
  ("Hipódromo y La Cantera", "norte", [(-58.5279, -33.0199), (-58.5321, -33.0224), (-58.5413, -33.019)]),
  ("San Isidro y Villa Malvina", "norte", [(-58.5284, -32.9953), (-58.5239, -32.9944), (-58.5276, -32.9984), (-58.5195, -32.9959)]),
  ("Roffo y 21 de Septiembre", "norte", [(-58.5334, -33.0021), (-58.535, -32.996), (-58.5398, -32.9957), (-58.5424, -33.0006)]),
  ("Irigoyen y Azotea", "conurbano", [(-58.5232, -33.0016), (-58.5255, -33.004)])],
 "cdeluruguay": [
  ("Centro", "capital", [(-58.232, -32.4852), (-58.237, -32.483)]),
  ("Puerto y Costanera", "capital", [(-58.2255, -32.485), (-58.224, -32.478), (-58.2205, -32.487)]),
  ("La Concepción y Universidad", "capital", [(-58.2346, -32.4935), (-58.230, -32.496), (-58.229, -32.4915)]),
  ("San Isidro", "conurbano", [(-58.2359, -32.4677), (-58.229, -32.470)]),
  ("Plaza Sarmiento y Cuarteles", "conurbano", [(-58.243, -32.488), (-58.244, -32.494)]),
  ("San Vicente", "conurbano", [(-58.2473, -32.4817)]),
  ("12 de Octubre", "conurbano", [(-58.243, -32.474)]),
  ("San Roque y 30 de Octubre", "norte", [(-58.2529, -32.4765), (-58.2563, -32.4757), (-58.258, -32.473)]),
  ("Hospital y Cementerio", "conurbano", [(-58.261, -32.482), (-58.256, -32.487)]),
  ("Villa Las Lomas", "norte", [(-58.2722, -32.4872), (-58.275, -32.479)]),
  ("Los Olivos", "norte", [(-58.2698, -32.4963)]),
  ("150 Viviendas", "norte", [(-58.2893, -32.4985), (-58.284, -32.497)])],
 "concordia": [
  ("Centro", "capital", [(-58.0173, -31.3950), (-58.0173, -31.3995), (-58.012, -31.395)]),
  ("Puerto", "capital", [(-58.0081, -31.3998), (-58.0106, -31.4049)]),
  ("La Bianca", "norte", [(-58.0062, -31.3494), (-58.0057, -31.343)]),
  ("Villa Adela", "conurbano", [(-58.0715, -31.3987)]),
  ("Pompeya", "conurbano", [(-58.0321, -31.3885), (-58.0373, -31.391), (-58.0425, -31.3868), (-58.0363, -31.3814)]),
  ("Benito Legerén", "norte", [(-58.0742, -31.434)]),
  ("Las Tejas", "norte", [(-58.0796, -31.4117)]),
  ("María Goretti y Tiro Federal", "conurbano", [(-58.0192, -31.4072), (-58.0232, -31.4076)]),
  ("San Francisco y Agua Patito", "norte", [(-58.0432, -31.3610), (-58.0445, -31.3582), (-58.0346, -31.3594)]),
  ("Fátima y El Silencio", "norte", [(-58.0505, -31.3655), (-58.0483, -31.3735), (-58.0678, -31.3587), (-58.0505, -31.3605)]),
  ("Nebel", "capital", [(-58.001, -31.3945), (-57.9962, -31.3909), (-58.0007, -31.388)]),
  ("Centenario", "conurbano", [(-58.027, -31.3765), (-58.0245, -31.3709)]),
  ("Constitución y 2 de Abril", "norte", [(-58.0400, -31.3670), (-58.0404, -31.3712), (-58.0410, -31.3757)]),
  ("Carretera La Cruz", "norte", [(-58.034, -31.413), (-58.029, -31.410)]),
  ("Lezca y San Agustín", "conurbano", [(-58.0077, -31.3888), (-58.0092, -31.3765), (-57.998, -31.3813)]),
  ("Salto Chico y Tavella", "agro", [(-58.0072, -31.3575), (-58.0140, -31.3565), (-58.0070, -31.3665), (-58.022, -31.358)]),
  ("Almirante Brown y Ex Aero Club", "conurbano", [(-58.0259, -31.4010), (-58.030, -31.4016), (-58.030, -31.3964)])]}
NOMBRE = {"gualeguaychu": "Gualeguaychú", "cdeluruguay": "Concepción del Uruguay", "concordia": "Concordia"}
CENTRO = {"gualeguaychu": (-58.5185, -33.0105), "cdeluruguay": (-58.246, -32.483), "concordia": (-58.034, -31.386)}

def leer(t, cols):
    return pq.read_table(f"{SRC}/{t}.parquet", columns=cols + ["geometry", "bbox"]).to_pylist()
def b64(a): return base64.b64encode(a.tobytes()).decode()
def polis(g):
    if g.is_empty: return []
    if g.geom_type == "Polygon": return [g]
    return [p for p in getattr(g, "geoms", []) if p.geom_type == "Polygon"]
def lineas(g):
    if g.is_empty: return []
    if g.geom_type == "LineString": return [g]
    return [p for p in getattr(g, "geoms", []) if p.geom_type == "LineString"]
def triangulos(gs, tol=1.0):
    """malla de triángulos en unidades de 0,5 m"""
    out = []
    for g in gs:
        for p in polis(g.simplify(tol)):
            anillos = [np.array(r.coords)[:-1] for r in [p.exterior, *p.interiors] if len(r.coords) > 3]
            if not anillos: continue
            v = np.concatenate(anillos); idx = earcut.triangulate_float64(v, np.cumsum([len(a) for a in anillos]).astype(np.uint32))
            out.append(v[idx])
    if not out: return np.zeros(0, "<i2")
    return np.clip(np.round(np.concatenate(out) * 2), -32767, 32767).astype("<i2").ravel()

GASTRO = {"food_and_drink"}; HOTEL = {"lodging"}; COMERCIO = {"shopping", "lifestyle_services"}
def rubro(r):
    h = ((r["taxonomy"] or {}).get("hierarchy") or [None])[0]
    return 0 if h in COMERCIO else 1 if h in GASTRO else 2 if h in HOTEL else None
RAW = {"loc": leer("place", ["taxonomy"]), "seg": leer("segment", ["names", "subtype", "class", "road_surface"]), "bld": leer("building", ["class", "names", "height", "num_floors"]),
       "agua": leer("water", ["names", "class"]), "uso": leer("land_use", ["names", "class"]), "tierra": leer("land", ["names", "class"]), "infra": leer("infrastructure", ["names", "class"])}

def generar(cid):
    x1, y1, x2, y2 = CAJAS[cid]; lon0, lat0 = CENTRO[cid]
    kx = 111320 * math.cos(math.radians(lat0)); ky = 110900
    proy = lambda x, y: ((x - lon0) * kx, (y - lat0) * ky)
    caja = box(*proy(x1, y1), *proy(x2, y2))
    en = lambda b: b["xmin"] < x2 and b["xmax"] > x1 and b["ymin"] < y2 and b["ymax"] > y1
    def geo(r):
        g = from_wkb(r["geometry"])
        if g.geom_type != "Point" and len(r["geometry"]) > 60000: g = g.intersection(box(x1 - .02, y1 - .02, x2 + .02, y2 + .02))
        g = mover(g, lambda a: (a - [lon0, lat0]) * [kx, ky])
        return g if g.is_valid else g.buffer(0)
    nombre = lambda r: (r["names"] or {}).get("primary")
    # agua
    rios = []; arroyos = []
    for r in RAW["agua"]:
        if not en(r["bbox"]) or r["class"] == "swimming_pool": continue
        g = geo(r).intersection(caja)
        if "Polygon" in g.geom_type or g.geom_type == "GeometryCollection": rios += [p for p in polis(g) if p.area > 60]
        else: arroyos += [(l, 9 if r["class"] == "river" else 3.5 if r["class"] == "canal" else 5 if r["class"] == "stream" else 2) for l in lineas(g)]
    agua = unary_union(rios); 
    # del otro lado del río Uruguay (Salto) no se dibuja nada
    tierra = caja.difference(agua)
    semillas = [(i, *map(float, proy(*s))) for i, (_, _, ss) in enumerate(BARRIOS[cid]) for s in ss]
    if cid == "concordia":
        ribera = [p for p in polis(tierra) if any(p.distance(Point(s[1], s[2])) < 5 for s in semillas)]
        tierra = unary_union(ribera)
    # calles
    CL = {"trunk": 0, "motorway": 0, "primary": 0, "secondary": 1, "tertiary": 2, "residential": 3, "unclassified": 3, "living_street": 3, "unknown": 3, "service": 4, "pedestrian": 5, "footway": 6, "path": 6, "cycleway": 6, "steps": 6, "bridleway": 6, "track": 3}
    calles = []
    for r in RAW["seg"]:
        if not en(r["bbox"]) or r["subtype"] == "water": continue
        riel = r["subtype"] == "rail"; c = 7 if riel else CL.get(r["class"], 3)
        if c == 6 and not nombre(r): continue
        sup = (r["road_surface"] or [{}])[0].get("value"); tierraSup = sup in ("unpaved", "dirt", "gravel") or r["class"] == "track"
        for l in lineas(geo(r).intersection(caja)):
            if tierra.distance(l.centroid) > 60 and cid == "concordia": continue
            calles.append(dict(g=l, c=c, n=nombre(r), t=tierraSup, sup=sup))
    # construcciones como rectángulos orientados
    casas = []
    for r in RAW["bld"]:
        if not en(r["bbox"]): continue
        g = geo(r)
        if g.is_empty or g.area < 14 or not caja.contains(g.centroid): continue
        m = g.minimum_rotated_rectangle
        if m.geom_type != "Polygon": continue
        c = np.array(m.exterior.coords); a, b = c[1] - c[0], c[2] - c[1]; la, lb = np.hypot(*a), np.hypot(*b)
        if lb > la: a, la, lb = b, lb, la
        ang = math.atan2(a[1], a[0]) % math.pi; f = math.sqrt(max(.35, min(1, g.area / max(1, la * lb))))
        casas.append([m.centroid.x, m.centroid.y, la * f, lb * f, ang, r["num_floors"] or 0, r["class"], nombre(r)])
    P = np.array([[c[0], c[1]] for c in casas])
    from shapely import contains_xy, prepare
    prepare(tierra); dentro = contains_xy(tierra, P[:, 0], P[:, 1]); casas = [c for c, d in zip(casas, dentro) if d]; P = P[dentro]
    # manzanas y barrios
    red = unary_union([c["g"] for c in calles if c["c"] < 5]); manz = [m for m in polygonize(red) if m.area < 400000]
    pts = STRtree([Point(*p) for p in P]); S = np.array([[s[1], s[2]] for s in semillas]); sb = [s[0] for s in semillas]
    zonas = collections.defaultdict(list)
    for m in manz:
        n = len(pts.query(m, "contains")); c = m.representative_point()
        if n < 3 or n / m.area < 0.00022: continue
        d = np.hypot(S[:, 0] - c.x, S[:, 1] - c.y); i = int(d.argmin())
        if d[i] > 1900: continue
        zonas[sb[i]].append(m)
    barrios = []; mask = []
    for i, (nom, perfil, ss) in enumerate(BARRIOS[cid]):
        u = unary_union(zonas[i]).buffer(28, join_style=2).buffer(-28, join_style=2)
        ps = sorted(polis(u), key=lambda p: -p.area); ps = [Polygon(p.exterior) for p in ps if p.area > max(15000, ps[0].area * .04)]
        mask.append(unary_union(ps))
    # sin superposición entre barrios
    for i in range(len(mask)):
        for j in range(i): mask[i] = mask[i].difference(mask[j])
        mask[i] = unary_union([p for p in polis(mask[i]) if p.area > 8000])
    bid = np.full(len(casas), 255, np.uint8)
    for i, m in enumerate(mask): prepare(m); bid[contains_xy(m, P[:, 0], P[:, 1])] = i
    # construcciones sueltas a menos de 260 m de un barrio cuentan como de ese barrio
    tm = STRtree(mask); suel = np.where(bid == 255)[0]
    if len(suel):
        q, dist = tm.query_nearest([Point(*P[k]) for k in suel], return_distance=True, all_matches=False)
        for k, i, d in zip(suel[q[0]], q[1], dist):
            if d < 260: bid[k] = i
    area = np.array([c[2] * c[3] for c in casas]); tot = area[bid < 255].clip(0, 400).sum()
    todos = unary_union(mask); mx0, my0, mx1, my1 = todos.bounds; W = 460; esc = W / (mx1 - mx0); H = round((my1 - my0) * esc)
    svg = lambda g, tol=14: "".join("M" + " ".join(f"{(x - mx0) * esc:.1f} {(my1 - y) * esc:.1f}" for x, y in p.exterior.simplify(tol).coords[:-1]) + "Z" for p in polis(g))
    aguaCerca = unary_union([agua, *[l.buffer(w) for l, w in arroyos if w >= 5]])
    for i, (nom, perfil, ss) in enumerate(BARRIOS[cid]):
        m = mask[i]; k = bid == i; big = max(polis(m), key=lambda p: p.area); c = big.representative_point() if not big.contains(big.centroid) else big.centroid
        con = tie = 0; nomC = collections.Counter()
        for s in calles:
            if s["c"] < 5 and m.contains(s["g"].centroid):
                L = s["g"].length
                if s["n"]: nomC[s["n"]] += L
                if s["sup"]: con += L; tie += L if s["t"] else 0
        cerca = float(np.mean([aguaCerca.distance(Point(*p)) < 170 for p in P[k][::max(1, k.sum() // 200)]])) if k.sum() else 0
        barrios.append(dict(id=f"b{i}", nombre=nom, perfil=perfil, pob=round(float(area[k].clip(0, 400).sum() / tot * 100), 1), casas=int(k.sum()), km2=round(m.area / 1e6, 2),
            tierra=round(tie / con, 2) if con > 800 else None, agua=round(cerca, 2), calles=[n for n, _ in nomC.most_common(14)],
            x=round(c.x), y=round(c.y), tri=b64(triangulos([m], 4)), poli=[[round(float(v)) for xy in p.exterior.simplify(4).coords[:-1] for v in xy] for p in polis(m)],
            path=svg(m), cx=round((c.x - mx0) * esc), cy=round((my1 - c.y) * esc)))
    # verde, arena, industria
    VERDE = {"park", "grass", "recreation_ground", "golf_course", "garden", "cemetery", "nature_reserve", "camp_site", "fairway", "pitch", "track", "playground", "stadium", "marina"}
    verde = []; cancha = []; bosque = []; arena = []; indus = []; hitos = {}
    HITO = {"hospital": "salud", "park": "plaza", "cemetery": "otro", "stadium": "deporte", "university": "escuela", "school": "escuela", "college": "escuela", "track": "deporte", "landfill": "basural", "recreation_ground": "plaza", "nature_reserve": "plaza", "railway": "otro"}
    for t in ("uso", "tierra", "infra"):
        for r in RAW[t]:
            if not en(r["bbox"]): continue
            g = geo(r)
            if not tierra.contains(g.centroid): continue
            c = r["class"]; n = nombre(r)
            if "Polygon" in g.geom_type:
                if c == "pitch": cancha.append(g)
                elif c in VERDE: verde.append(g)
                elif c in ("wood", "forest", "scrub", "orchard"): bosque.append(g)
                elif c in ("beach", "sand"): arena.append(g)
                elif c in ("industrial", "landfill", "quarry"): indus.append(g)
            if n and c in HITO and len(n) < 46: hitos.setdefault(n, (HITO[c], round(g.centroid.x), round(g.centroid.y), round(g.area)))
    for c in casas:
        if c[7] and c[6] in ("hospital", "school", "church", "cathedral", "government", "civic", "public", "museum", "train_station", "university", "chapel", "stadium", "library", "fire_station"):
            tipo = {"hospital": "salud", "school": "escuela", "university": "escuela", "church": "iglesia", "cathedral": "iglesia", "chapel": "iglesia", "stadium": "deporte"}.get(c[6], "publico")
            hitos.setdefault(c[7], (tipo, round(c[0]), round(c[1]), round(c[2] * c[3])))
    for i, b in enumerate(barrios): b["hitos"] = [n for n, h in hitos.items() if mask[i].contains(Point(h[1], h[2])) and h[0] in ("plaza", "salud", "escuela", "deporte", "publico")][:6]
    # cantidad de comercios, gastronomía y alojamientos registrados en cada barrio (solo el número, sin nombres)
    for b in barrios: b["loc"] = [0, 0, 0]
    for r in RAW["loc"]:
        k = rubro(r)
        if k is None or not en(r["bbox"]): continue
        q = geo(r); i = next((i for i in range(len(barrios)) if mask[i].contains(q)), None)
        if i is not None: barrios[i]["loc"][k] += 1
    # orden por celdas: comprime mejor y permite dibujar por sectores
    verdeU = unary_union([g.buffer(0) for g in verde]) if verde else Polygon()
    sel = [i for i in range(len(casas))]; CEL = 256
    sel.sort(key=lambda i: (int((casas[i][0] + 16384) // CEL), int((casas[i][1] + 16384) // CEL), round(casas[i][4], 1)))
    n = len(sel); X = np.array([[casas[i][0], casas[i][1]] for i in sel]); xy = np.round(X * 4).clip(-32767, 32767).astype("<i2")
    dims = np.array([[min(255, max(4, round(casas[i][2] * 2))), min(255, max(4, round(casas[i][3] * 2)))] for i in sel], np.uint8)
    ang = np.array([round(casas[i][4] / math.pi * 256) % 256 for i in sel], np.uint8)
    pisos = np.array([min(30, int(casas[i][5])) for i in sel], np.uint8); bb = bid[sel]
    # calles
    nombres = sorted({c["n"] for c in calles if c["n"]}); ni = {n: i + 1 for i, n in enumerate(nombres)}; pt = []; meta = []
    tree = STRtree(mask)
    for c in calles:
        g = c["g"].simplify(.8); co = np.round(np.array(g.coords)[:, :2] * 2).clip(-32767, 32767).astype(int)
        mid = g.interpolate(.5, normalized=True); q = tree.query(mid, "intersects"); b = int(q[0]) if len(q) else 255
        meta += [c["c"] | (8 if c["t"] else 0), len(co), ni.get(c["n"], 0) & 255, ni.get(c["n"], 0) >> 8, b]; pt.append(co)
    arr = [np.round(np.array(l.simplify(1.5).coords)[:, :2] * 2).astype(int).ravel().tolist() + [w] for l, w in arroyos if tierra.distance(l) < 5]
    data = dict(id=cid, nombre=NOMBRE[cid], fuente=f"Overture Maps {VERSION}: © colaboradores de OpenStreetMap (ODbL) y Google Open Buildings", lon0=lon0, lat0=lat0,
        caja=[round(v) for v in caja.bounds], w=W, h=H, barrios=barrios, nombres=nombres, hitos=[[n, *v] for n, v in hitos.items()], arroyos=arr, nCasas=n, nCalles=len(calles),
        casasXY=b64(np.diff(xy, axis=0, prepend=np.zeros((1, 2), "<i2")).astype("<i2").T.copy()), casasWH=b64(dims.T.copy()), casasAng=b64(ang), casasPisos=b64(pisos), casasBar=b64(bb),
        calMeta=b64(np.array(meta, np.uint8)), calPts=b64(np.concatenate(pt).astype("<i2")),
        agua=b64(triangulos([agua.intersection(caja)], 2)), otra=b64(triangulos([caja.difference(agua).difference(tierra)], 6)) if cid == "concordia" else "",
        verde=b64(triangulos([verdeU])), cancha=b64(triangulos(cancha)), bosque=b64(triangulos([unary_union([b.buffer(0) for b in bosque])], 3)) if bosque else "", arena=b64(triangulos(arena)), indus=b64(triangulos([unary_union([b.buffer(0) for b in indus])], 2)) if indus else "")
    with open(f"{OUT}/ciudad_{cid}.js", "w") as f:
        f.write(f"// {NOMBRE[cid]}: generado por tools/ciudades/generar.py. {data['fuente']}. No editar a mano.\n(window.CIUDAD_REAL = window.CIUDAD_REAL || {{}}).{cid} = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n")
    liv = {k: v for k, v in data.items() if k in ("w", "h")}; liv["barrios"] = [{k: v for k, v in b.items() if k not in ("poli", "tri", "x", "y")} for b in barrios]
    print(cid, n, "casas", len(calles), "tramos", H, os.path.getsize(f"{OUT}/ciudad_{cid}.js") // 1024, "KB"); [print("   ", b["id"], b["nombre"], b["pob"], b["casas"], b["km2"], b["tierra"], b["agua"], b["calles"][:3]) for b in barrios]
    return liv

if __name__ == "__main__":
    ids = sys.argv[2:] or list(CAJAS); livs = {c: generar(c) for c in ids}
    if len(ids) == len(CAJAS):
        with open(f"{OUT}/geo_reales.js", "w") as f:
            f.write("// Barrios de las ciudades con mapa real (generado por tools/ciudades/generar.py). No editar a mano.\nconst GEO_REALES = " + json.dumps(livs, ensure_ascii=False, separators=(",", ":")) + ";\n// Reemplazan a las zonas esquemáticas de js/geo_er.js\nfor (const id in GEO_REALES) { const C = CIUDADES_AR.find(c => c.id === id); if (C) Object.assign(C, { w: GEO_REALES[id].w, h: GEO_REALES[id].h, barrios: GEO_REALES[id].barrios, esquematico: false, real: true }); }\n")
