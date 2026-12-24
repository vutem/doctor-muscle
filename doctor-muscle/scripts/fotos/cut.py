import sys,os
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
import pillow_avif
FLOOD=('creatina-nutrata--300g--refil','pasta-de-amendoim-com-whey-pistache','glutamina-nutrata','beta-alanina-nutrata','whey-concentrado-nutrata')
S=None
def mask(f,rgb):
    global S
    c='mask/'+os.path.basename(f)+'.png'
    if not os.path.exists(c):
        from rembg import remove,new_session
        S=S or new_session('isnet-general-use'); os.makedirs('mask',exist_ok=True)
        remove(rgb,session=S,only_mask=True).save(c)
    return np.asarray(Image.open(c).convert('L')).astype(np.float32)/255
def outer(bg):
    l,_=nd.label(bg); e=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]); return np.isin(l,e[e>0])
def run(f,o,mx=720,fill=True):
    im=Image.open(f).convert('RGBA'); A=np.asarray(im)
    if A[...,3].min()>250:
        rgb=im.convert('RGB')
        if os.path.basename(f).startswith(FLOOD):
            solid=nd.binary_opening(~outer(A[...,:3].min(-1)>246),iterations=3); l,n=nd.label(solid)
            solid=l==1+np.argmax(nd.sum(solid,l,range(1,n+1))); a=solid.astype(np.float32)
        else:
            a=np.clip((mask(f,rgb)-.35)/.5,0,1)
            if fill:
                a=np.where(outer(a<.5)|(a>=.5),a,1); inner=nd.binary_erosion(nd.binary_fill_holes(a>.5),iterations=5); a=np.where(inner,1,a)
        a=Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))
        im=rgb.convert('RGBA'); im.putalpha(a)
    bb=im.getchannel('A').point(lambda v:255 if v>30 else 0).getbbox(); im=im.crop(bb); im.thumbnail((mx,mx),Image.LANCZOS)
    im.save(o,'WEBP',quality=84,method=5)
if __name__=='__main__':
    os.makedirs('cutout',exist_ok=True)
    for f in sys.argv[1:]: run(f,'cutout/'+os.path.basename(f)+'.webp')
