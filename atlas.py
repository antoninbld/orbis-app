import shapefile,json,zipfile,os,urllib.request,tempfile
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from pathlib import Path
out=Path('assets');out.mkdir(exist_ok=True)
def source(f):
 p=Path(tempfile.gettempdir())/(f+'.zip')
 if not p.exists():urllib.request.urlretrieve('https://naturalearth.s3.amazonaws.com/'+('50m_cultural/' if f.startswith('ne_') else '50m_raster/')+p.name,p)
 return p
w=6144;h=w//2
mask=Image.new('L',(w,h));d=ImageDraw.Draw(mask)
countries=[]
for i,s in enumerate(shapefile.Reader(str(source('ne_50m_admin_0_countries'))).shapeRecords(),1):
 a=s.record
 code={'Somaliland':'XS','N. Cyprus':'XC','Siachen Glacier':'XG'}.get(a.NAME,a.ISO_A2_EH)
 countries.append(dict(id=code,n=a.NAME_FR or a.NAME,x=a.LABEL_X,y=a.LABEL_Y,p=a.POP_EST,year=a.POP_YEAR,i=i,region={"North America":"Amérique du Nord","South America":"Amérique du Sud","Asia":"Asie","Europe":"Europe","Africa":"Afrique","Oceania":"Océanie","Antarctica":"Antarctique"}.get(a.CONTINENT,"")))
 g=s.shape.__geo_interface__
 for poly in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):
  for j,ring in enumerate(poly):d.polygon([((x+180)*w/360,(90-y)*h/180) for x,y in ring],fill=i if not j else 0)
cities=[]
for a in shapefile.Reader(str(source('ne_50m_populated_places'))).records():
 cities.append(dict(n=a.NAME_FR or a.NAME,id=a.ISO_A2,x=a.LONGITUDE,y=a.LATITUDE,p=a.POP_MAX,cap=a.FEATURECLA=='Admin-0 capital'))
json.dump(dict(countries=sorted(countries,key=lambda c:-c['p']),cities=sorted(cities,key=lambda c:-c['p'])),open(out/'atlas.json','w'))
mask.save(out/'mask.png')
z=zipfile.ZipFile(source('NE2_50M_SR_W'))
img=Image.open(z.open('NE2_50M_SR_W/NE2_50M_SR_W.tif')).resize((w,h)).convert('RGB')
img=img.filter(ImageFilter.UnsharpMask(3,170,2))
for y in range(0,h,128):
 box=(0,y,w,y+128)
 a=np.array(img.crop(box),float);m=np.array(mask.crop(box))
 r,g,b=a.transpose(2,0,1)
 sea=np.stack([r*.32-20,g*.56-36,b*.68-34],2)
 land=(a-160)*1.17+[139,141,118]
 img.paste(Image.fromarray(np.uint8(np.clip(np.where(((m==0)&(b>r+15))[:,:,None],sea,land),0,255))),box)
img.save(out/'earth.jpg',quality=90)
img.resize((1800,900)).save(out/'cover.jpg',quality=83)
Image.open(out/'earth.jpg').save(out/'earth.webp',quality=84)
