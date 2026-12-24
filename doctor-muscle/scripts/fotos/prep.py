# Gera as fotos finais: ingredientes (i-*), embalagens (p-*) e cenas (cena-*).
import json,os,glob,sys
from PIL import Image,ImageOps
OUT=os.environ.get('SITE','/home/user/doctor-muscle')+'/src/assets/img/'
I={l.split()[0]:l.split()[1:] for l in open('ing.txt') if l.strip()}
def fit(f,o,w,h,q,cy=.5,cx=.5): ImageOps.fit(ImageOps.exif_transpose(Image.open(f)).convert('RGB'),(w,h),Image.LANCZOS,centering=(cx,cy)).save(OUT+o+'.webp',quality=q,method=6)
for n,r in I.items(): fit('ing/'+n,'i-'+n,640,480,58,float(r[1]) if len(r)>1 else .5)
S={}
for f in sorted(glob.glob('cutout/*.webp')):
    k=os.path.basename(f)[:-5]; im=Image.open(f).convert('RGBA'); im.thumbnail((560,560),Image.LANCZOS); im.save(OUT+'p-'+k+'.webp',quality=68,method=6); S[k]=im.size
json.dump(S,open(OUT[:-len('src/assets/img/')]+'src/data/fotos.json','w'),indent=0)
fit('cena/cafe','cena-cafe',1600,1000,70,1); fit('cena/treino','cena-treino',1600,1000,45)
print(len(I),len(S))
