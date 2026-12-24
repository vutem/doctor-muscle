import sys
from PIL import Image
from rembg import remove,new_session
s=new_session('isnet-general-use')
for n in sys.argv[1:]: remove(Image.open('cena/'+n).convert('RGB'),session=s,only_mask=True).save('cena/'+n+'.m.png')
