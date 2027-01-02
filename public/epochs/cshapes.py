"""Orbis • CShapes adaptations under CC BY-NC-SA 4.0, see NOTICE.txt.
Run with pyshp 3 and shapely 2.2 in the directory containing the extracted
CShapes-2.0.shp and CShapes-Europe.geojson from https://icr.ethz.ch/data/cshapes/
"""
import datetime, gzip, json, shapefile, shapely
from pathlib import Path
from shapely.geometry import shape

years = [1886,1890,1895,1898,1899,1905,1910,1918,1919,1925,1933,1939,1940,1942,1947,1950,1955,1962,1965,1970,1975,1980,1985,1989,1991,1992,1995]
europe = [1816,1820,1830,1831,1840,1848,1850,1856,1860,1861,1866,1867,1870,1871,1877]
def encode(r):
    x=y=0
    out=[]
    for lon,lat in r.coords:
        a,b=round(lon*10000),round(lat*10000)
        out.extend([a-x,b-y])
        x,y=a,b
    return out

def record(name, geo, dates):
    g=shape(geo)
    if not g.is_valid: g=g.buffer(0)
    polys=[p.simplify(0.035) for p in shapely.get_parts(g) if p.area>0.001]
    if not polys: polys=[max(shapely.get_parts(g),key=lambda p:p.area)]
    rings=[[encode(p.exterior)]+[encode(r) for r in p.interiors] for p in polys]
    disk=max((shapely.maximum_inscribed_circle(p,tolerance=.04) for p in polys),key=lambda l:l.length)
    return [dates[0],dates[-1],name,rings,[*map(lambda n:round(n,3),disk.coords[0]),round(disk.length,2)]]

def write(key,rows):
    data=json.dumps(rows,separators=(',',':'),ensure_ascii=False).encode()
    Path(key+'.bin').write_bytes(gzip.compress(data,mtime=0))

eu=[]
for f in json.loads(Path('CShapes-Europe.geojson').read_text())['features']:
    p=f['properties']
    dates=[y for y in europe if p['From']<=y<=p['To']]
    if dates: eu.append(record(p['Name'],f['geometry'],dates))
write('europe',eu)
groups={'world':[],'early':[],'late':[]}
for item in shapefile.Reader('CShapes-2.0.shp',encoding='latin1').iterShapeRecords():
    r=item.record
    dates=[y for y in years if r[6]<=datetime.date(y,12,31)<=r[10]]
    if dates:
        key='early' if dates[-1]<1945 else 'late' if dates[0]>1945 else 'world'
        groups[key].append(record(r[0],item.shape.__geo_interface__,dates))
for k,rows in groups.items(): write(k,rows)
