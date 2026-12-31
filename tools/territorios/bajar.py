"""Baja los datos abiertos con los que se arman los mapas de la Argentina y de Entre Ríos:
límites, ríos, rutas y localidades (Overture Maps / OpenStreetMap), relieve (Terrain Tiles) y suelo (ESA WorldCover).
Uso: pip install pyarrow shapely numpy pillow rasterio ; python3 tools/territorios/bajar.py /tmp/geo [areas seg rios dem suelo]
"""
import concurrent.futures as cf, io, math, os, sys, urllib.request
import numpy as np
VERSION = "2026-12-16.0"
AR = (-74, -56, -53, -21.5); ER = (-61, -34.3, -57.5, -30)

def vectores(dest, que):
    import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.parquet as pq
    s3 = fs.S3FileSystem(anonymous=True, region="us-west-2", proxy_options=os.environ.get("HTTPS_PROXY") or None); f = ds.field
    D = lambda th, t: ds.dataset(f"overturemaps-us-west-2/release/{VERSION}/theme={th}/type={t}/", filesystem=s3, format="parquet")
    bb = lambda x1, y1, x2, y2: (f("bbox", "xmin") < x2) & (f("bbox", "xmax") > x1) & (f("bbox", "ymin") < y2) & (f("bbox", "ymax") > y1)
    def g(n, d, q, c=None): tb = d.to_table(filter=q, columns=c); pq.write_table(tb, f"{dest}/{n}.parquet"); print(n, tb.num_rows, flush=True)
    if que == "areas":
        d = D("divisions", "division_area")
        g("areas", d, (f("country") == "AR") & f("subtype").isin(["region", "county"])); g("fk", d, f("country") == "FK")
        g("divs", D("divisions", "division"), f("country") == "AR", ["id", "names", "subtype", "class", "population", "region", "geometry"])
    if que == "seg":
        g("seg", D("transportation", "segment"), bb(*AR) & (f("class").isin(["trunk", "motorway"]) | ((f("class").isin(["primary", "secondary"]) | (f("subtype") == "rail")) & bb(*ER))), ["names", "subtype", "class", "routes", "bbox", "geometry"])
    if que == "rios":
        g("rios", D("base", "water"), bb(*AR) & ((f("class") == "river") | ((f("class") == "stream") & bb(*ER))), ["names", "class", "bbox", "geometry"])

def relieve(dest):
    from PIL import Image
    tx = lambda lon, z: (lon + 180) / 360 * 2 ** z
    ty = lambda lat, z: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** z
    def get(a):
        z, x, y = a
        for i in range(5):
            try:
                b = urllib.request.urlopen(f"https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png", timeout=30).read()
                return a, np.asarray(Image.open(io.BytesIO(b)).convert("RGB"), dtype=np.float32)
            except OSError:
                if i == 4: raise
    for n, z, (x1, y1, x2, y2) in [("ar", 7, (-77, -58, -44, -19)), ("er", 10, (-61.4, -34.7, -57, -29.5))]:
        X0, X1, Y0, Y1 = int(tx(x1, z)), int(tx(x2, z)), int(ty(y2, z)), int(ty(y1, z)); o = np.zeros(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256), np.float32)
        with cf.ThreadPoolExecutor(24) as p:
            for (_, x, y), a in p.map(get, [(z, x, y) for x in range(X0, X1 + 1) for y in range(Y0, Y1 + 1)]):
                o[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        np.savez(f"{dest}/dem_{n}.npz", o=o, z=z, X0=X0, Y0=Y0); print("relieve", n, o.shape, flush=True)

def suelo(dest):
    import rasterio
    from rasterio.enums import Resampling
    os.environ.update(AWS_NO_SIGN_REQUEST="YES", AWS_REGION="eu-central-1", GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4")
    def tile(a):
        la, lo, px = a; n = f"{'N' if la >= 0 else 'S'}{abs(la):02d}{'E' if lo >= 0 else 'W'}{abs(lo):03d}"
        try:
            with rasterio.open(f"/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{n}_Map.tif") as r: return a, r.read(1, out_shape=(px, px), resampling=Resampling.nearest)
        except rasterio.errors.RasterioIOError as e:
            if "404" not in str(e): raise
            return a, None  # en mar abierto no hay hoja
    for n, (x1, y1, x2, y2), px in [("ar", (-78, -57, -51, -18), 288), ("er", (-63, -36, -57, -27), 1500)]:
        L = [(la, lo, px) for la in range(y1, y2, 3) for lo in range(x1, x2, 3)]; o = np.zeros(((y2 - y1) // 3 * px, (x2 - x1) // 3 * px), np.uint8); falta = 0
        with cf.ThreadPoolExecutor(16) as p:
            for (la, lo, _), d in p.map(tile, L):
                if d is None: falta += 1; continue
                i = (y2 - 3 - la) // 3 * px; j = (lo - x1) // 3 * px; o[i:i + px, j:j + px] = d
        np.savez_compressed(f"{dest}/lc_{n}.npz", o=o, b=(x1, y1, x2, y2)); print("suelo", n, o.shape, "hojas sin tierra", falta, flush=True)

if __name__ == "__main__":
    dest = sys.argv[1]; os.makedirs(dest, exist_ok=True)
    for q in sys.argv[2:] or ["areas", "seg", "rios", "dem", "suelo"]:
        relieve(dest) if q == "dem" else suelo(dest) if q == "suelo" else vectores(dest, q)
