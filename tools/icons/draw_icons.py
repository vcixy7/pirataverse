"""Gera os PNGs 16x16 dos ícones a partir das grades (icons_*.py).
Uso: python3 tools/icons/draw_icons.py   (depois rode build_atlas.py)"""
import os,sys
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from palette import PAL
from icons_c import I
ROOT=os.path.abspath(os.path.join(HERE,'..','..'));OUT=os.path.join(ROOT,'assets','icons')
N=16;OUTL=PAL['k']
def render(rows):
    h=len(rows);w=max(len(r) for r in rows)
    if w>14 or h>14: raise SystemExit(f'grande demais {w}x{h}')
    ox=(N-w)//2;oy=(N-h)//2
    g=[[None]*N for _ in range(N)]
    for y,r in enumerate(rows):
        for x,ch in enumerate(r.ljust(w,'.')):
            if ch in '. ':continue
            if ch not in PAL: raise SystemExit(f'cor {ch!r}')
            g[oy+y][ox+x]=PAL[ch]
    # contorno automático: vizinho vazio de um pixel pintado vira contorno
    add=[]
    for y in range(N):
        for x in range(N):
            if g[y][x] is None and any(0<=y+dy<N and 0<=x+dx<N and g[y+dy][x+dx] not in (None,OUTL) for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))):
                add.append((x,y))
    for x,y in add:g[y][x]=OUTL
    im=Image.new('RGBA',(N,N),(0,0,0,0))
    for y in range(N):
        for x in range(N):
            if g[y][x]:im.putpixel((x,y),g[y][x]+(255,))
    return im
if __name__=='__main__':
    n=0
    for name,(cat,rows,_) in I.items():
        d=os.path.join(OUT,cat);os.makedirs(d,exist_ok=True)
        render(rows).save(os.path.join(d,name+'.png'),optimize=True);n+=1
    print(n,'ícones desenhados')
