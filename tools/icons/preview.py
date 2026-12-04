"""Prancha de conferência: todos os ícones ampliados, com nome, em fundo escuro e claro."""
import os,glob,sys
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__));D=os.path.join(HERE,'..','..','assets','icons')
out=sys.argv[1] if len(sys.argv)>1 else 'icons_preview.png'
F=sorted(glob.glob(os.path.join(D,'*','*.png')));S=4;CW=104;CH=92;C=10
R=(len(F)+C-1)//C;im=Image.new('RGB',(C*CW,R*CH),(11,26,48));d=ImageDraw.Draw(im)
for i,f in enumerate(F):
    x,y=(i%C)*CW,(i//C)*CH;ic=Image.open(f).resize((16*S,16*S),Image.NEAREST)
    d.rectangle([x+CW//2+2,y+4,x+CW-4,y+4+16*2],fill=(220,214,196))
    im.paste(ic,(x+4,y+4),ic);sm=Image.open(f).resize((32,32),Image.NEAREST);im.paste(sm,(x+CW//2+6,y+4),sm)
    d.text((x+4,y+16*S+8),os.path.basename(f)[:-4],fill=(230,230,230))
im.save(out);print(out,im.size)
