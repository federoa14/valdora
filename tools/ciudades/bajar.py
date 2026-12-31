"""Baja de Overture Maps (OpenStreetMap + Google Open Buildings) lo que hace falta para armar las ciudades.
Uso: pip install pyarrow shapely mapbox_earcut numpy ; python3 tools/ciudades/bajar.py /tmp/geo ; python3 tools/ciudades/generar.py /tmp/geo
"""
import os, sys
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.parquet as pq
VERSION = "2026-12-16.0"
CAJAS = {"gualeguaychu": (-58.58, -33.06, -58.46, -32.96), "cdeluruguay": (-58.302, -32.53, -58.20, -32.44), "concordia": (-58.092, -31.447, -57.985, -31.335)}
TIPOS = {"place": "places", "segment": "transportation", "building": "buildings", "water": "base", "land_use": "base", "land": "base", "infrastructure": "base"}
if __name__ == "__main__":
    dest = sys.argv[1]; os.makedirs(dest, exist_ok=True)
    s3 = fs.S3FileSystem(anonymous=True, region="us-west-2", proxy_options=os.environ.get("HTTPS_PROXY") or None)
    f = ds.field
    for t in sys.argv[2:] or TIPOS:
        d = ds.dataset(f"overturemaps-us-west-2/release/{VERSION}/theme={TIPOS[t]}/type={t}/", filesystem=s3, format="parquet")
        e = None
        for x1, y1, x2, y2 in CAJAS.values():
            q = (f("bbox", "xmin") < x2) & (f("bbox", "xmax") > x1) & (f("bbox", "ymin") < y2) & (f("bbox", "ymax") > y1)
            e = q if e is None else e | q
        tb = d.to_table(filter=e); pq.write_table(tb, f"{dest}/{t}.parquet"); print(t, tb.num_rows, flush=True)
