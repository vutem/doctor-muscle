from cena import *
S={}
# Suplementos: só embalagens reais do catálogo e um halter fotografado
it=[(pack('whey-100-hd-black-skull--900g--chocolate'),1290,905,480,1.12),(pack('whey-protein-isolado-dux--900g--morango'),1610,900,450,1.15),
    (pack('pre-treino-panic-adaptogen--300g--morango'),1835,930,250,1),(pack('creatina-new-millen--300g'),1480,950,265,1),(obj('halter'),1995,975,140,1.5)]
r,bg,c=scene('perf',it,[],(.95,.6)); r['bench']=bench('wood2','perf-bench',.62,.6,(1,.86,.82),(.5,1.25)); S['perf']=r
al=bits('soltas',12,40); cr=bits('cranb',8,30); print(len(al),len(cr))
it=[(obj('granola',(.262,0,.735,1)),1330,900,440,1.02),(pack('pasta-de-amendoim-tradicional-power-one--1kg--lisa'),1610,895,370,1),(obj('tamaras',(.38,0,1,1),lambda x,y:(y>.6)&(x<.44+(y-.6)*.95)),1880,945,205,1),(obj('caju'),1400,965,160,1)]
lo=[(al[0],1230,955),(al[1],1310,975),(al[2],1755,978),(cr[0],1170,962),(cr[1],1390,985),(cr[3],2115,975),(cr[2],1700,985)]
r,bg,c=scene('nat',it,lo,(.75,.35)); r['bench']=bench('wood1','nat-bench',.93,.72,(.93,.86,.72),(.92,1.04)); S['nat']=r
json.dump(S,open(OUT[:-len('src/assets/img/')]+'src/data/stage.json','w'),indent=1)
for k,b in(('perf','#6d0d12'),('nat','#f6f0e2')):
    im=Image.new('RGBA',(W,H),b)
    for l in [S[k]['bench'],S[k]['shadow'],*( [S[k]['lshadow']] if 'lshadow' in S[k] else []),S[k]['obj'],*S[k]['bits']]:
        im.alpha_composite(Image.open(OUT+l['src']+'.webp').convert('RGBA'),(round(l['x']*W/100),round(l['y']*H/100)))
    im.convert('RGB').resize((1400,700)).save(f'/tmp/{k}.jpg')
