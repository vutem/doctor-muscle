import json,sys,os
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance,ImageDraw,ImageChops
from scipy import ndimage as nd
W,H=2200,1100; OUT=os.environ.get('SITE','/home/user/doctor-muscle')+'/src/assets/img/'; HZ,FR=816,997
def obj(n,crop=None,cut=None):
    a=Image.open('cena/'+n).convert('RGB'); m=np.asarray(Image.open('cena/'+n+'.m.png').convert('L')).astype('f4')/255
    m=np.clip((m-.4)/.5,0,1)
    if crop: k=np.zeros_like(m); h,w=m.shape; x0,y0,x1,y1=[int(v) for v in (crop[0]*w,crop[1]*h,crop[2]*w,crop[3]*h)]; k[y0:y1,x0:x1]=1; m=m*k
    if cut: h,w=m.shape; yy,xx=np.mgrid[0:h,0:w]; m=np.where(cut(xx/w,yy/h),0,m)
    l,c=nd.label(m>.3); m=np.where(l==1+np.argmax(nd.sum(m,l,range(1,c+1))),m,0)
    a=a.convert('RGBA'); a.putalpha(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)))
    return a.crop(a.getchannel('A').point(lambda v:255*(v>30)).getbbox())
def pack(k):
    import cut,os
    o='/tmp/hero-'+k+'.webp'
    if not os.path.exists(o): cut.run('pack/'+k,o,mx=1000)
    return Image.open(o).convert('RGBA')
def bits(n,idx,h):
    a=Image.open('cena/'+n).convert('RGB'); A=np.asarray(a).astype(int); fg=nd.binary_opening((A.max(-1)-A.min(-1))>55,iterations=3)
    l,c=nd.label(fg); s=nd.sum(fg,l,range(1,c+1)); sl=nd.find_objects(l); med=np.median(s[s>800]); ok=[i for i in range(c) if .5*med<s[i]<1.6*med]
    r=[]
    for i in ok[:idx]:
        m=nd.binary_fill_holes(l[sl[i]]==i+1); p=a.crop((sl[i][1].start,sl[i][0].start,sl[i][1].stop,sl[i][0].stop)).convert('RGBA')
        p.putalpha(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.GaussianBlur(1))); p=p.rotate(90,expand=True) if p.height>p.width else p
        p=p.crop(p.getbbox()); w=int(p.width*h/p.height); r.append(p.resize((w,h),Image.LANCZOS))
    return r
def persp(im,quad,size):  # quad de origem -> retangulo
    return im.transform(size,Image.QUAD,quad,Image.BICUBIC)
def bench(src,name,bright,face,tint,spec):
    t=Image.open('cena/'+src).convert('RGB'); w,h=t.size
    # tampo: mais comprimido ao fundo
    dh=FR-HZ; top=np.zeros((dh,W,3),'u1'); T=np.asarray(t.resize((W*2,int(h*W*2/w)//2)))
    th,tw=T.shape[:2]; f=1.352
    for y in range(dh):
        k=y/dh; sc=1+(f-1)*k; v=(1-1/sc)/(1-1/f); sy=int(v*(th-1)*.62)
        xs=((np.arange(W)-W/2)/sc*1.352+tw/2).astype(int); top[y]=T[sy,np.clip(xs,0,tw-1)]
    fh=H-FR; fc=np.asarray(t.resize((W,int(h*W/w))).crop((0,int(h*W/w*.4),W,int(h*W/w*.4)+fh))).astype('f4')*face
    a=np.concatenate([top.astype('f4')*bright,fc*bright])*np.array(tint)
    x=np.linspace(0,1,W)[None,:,None]; y=np.arange(H-HZ)[:,None,None]
    a*= (spec[0]+(spec[1]-spec[0])*np.exp(-((x-.72)/.34)**2)); a[dh:]*=1-.35*((y[dh:]-dh)/fh)
    a[dh-3:dh]=a[dh-3:dh]*1.0+26; a[dh:dh+3]*=.55
    im=Image.fromarray(np.clip(a,0,255).astype('u1')).filter(ImageFilter.UnsharpMask(1,60)); im.save(OUT+name+'.webp',quality=56,method=6)
    return dict(src=name,x=0,y=HZ/H*100,w=100,h=(H-HZ)/H*100,pw=W,ph=H-HZ)
def save(im,name,q=74):
    b=im.getchannel('A').point(lambda v:255*(v>3)).getbbox(); c=im.crop(b); c.save(OUT+name+'.webp',quality=q,method=6)
    return dict(src=name,x=round(b[0]/W*100,3),y=round(b[1]/H*100,3),w=round(c.width/W*100,3),h=round(c.height/H*100,3),pw=c.width,ph=c.height)
def shade(items,dark,soft):
    s=Image.new('L',(W,H),0); d=ImageDraw.Draw(s); s2=s.copy(); d2=ImageDraw.Draw(s2)
    for im,x,base in items:
        w=im.width; d.ellipse((x+w*.02,base-13,x+w*.98,base+9),fill=int(255*dark)); d2.ellipse((x-w*.12,base-34,x+w*1.0,base+30),fill=int(255*soft))
    s=ImageChops.lighter(s.filter(ImageFilter.GaussianBlur(6)),s2.filter(ImageFilter.GaussianBlur(20)))
    A=np.asarray(s).copy(); A[:HZ]=0; o=Image.new('RGBA',(W,H),(8,4,2,0)); o.putalpha(Image.fromarray(A)); return o
def scene(k,items,loose,dark):
    c=Image.new('RGBA',(W,H)); out=[]
    for im,x,base,h,g in items:
        im=im.resize((int(im.width*h/im.height),h),Image.LANCZOS)
        if g!=1: al=im.getchannel('A'); im=ImageEnhance.Brightness(im.convert('RGB')).enhance(g).convert('RGBA'); im.putalpha(al)
        # sombra de um objeto no de trás
        sh=Image.new('RGBA',(W,H)); sh.paste((0,0,0,95),(x-14,base-h+18),im.getchannel('A')); sh=sh.filter(ImageFilter.GaussianBlur(16)); A=ImageChops.multiply(sh.getchannel('A'),c.getchannel('A')); sh.putalpha(A)
        c.alpha_composite(sh); c.alpha_composite(im,(x,base-h)); out.append((im,x,base))
    r=dict(obj=save(c,k+'-obj'),shadow=save(shade(out,*dark),k+'-shadow',40)); B=[]; L=[]
    for i,(im,x,base) in enumerate(loose):
        l=Image.new('RGBA',(W,H)); l.alpha_composite(im,(x,base-im.height)); B.append(save(l,f'{k}-solto{i}')); L.append((im,x,base-2))
    if L: r['lshadow']=save(shade(L,.6,.18),k+'-lshadow',40)
    r['bits']=B; c2=Image.new('RGB',(W,H),'#4d0a0e' if k=='perf' else '#f3ecdc'); return r,c2,c
