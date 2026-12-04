"""Junta todos os PNGs de assets/icons/<categoria>/*.png num atlas só (sheet.png)
e escreve o registro central assets/icons/icons.js (GAME_ASSETS + ic()).
Pra trocar um ícone: substitua o PNG (16x16, fundo transparente) e rode este script."""
import os,json,glob,hashlib
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.abspath(os.path.join(HERE,'..','..'));D=os.path.join(ROOT,'assets','icons')
N=16;COLS=16
files=sorted(glob.glob(os.path.join(D,'*','*.png')))
rows=(len(files)+COLS-1)//COLS
sheet=Image.new('RGBA',(COLS*N,rows*N),(0,0,0,0));reg={}
for i,f in enumerate(files):
    im=Image.open(f).convert('RGBA')
    if im.size!=(N,N):im=im.resize((N,N),Image.NEAREST)
    x,y=i%COLS,i//COLS;sheet.paste(im,(x*N,y*N))
    cat=os.path.basename(os.path.dirname(f));name=os.path.splitext(os.path.basename(f))[0]
    if name in reg:raise SystemExit('nome repetido: '+name)
    reg[name]={'file':f'assets/icons/{cat}/{name}.png','x':x,'y':y}
sheet.save(os.path.join(D,'sheet.png'),optimize=True)
ver=hashlib.md5(open(os.path.join(D,'sheet.png'),'rb').read()).hexdigest()[:8]
js=f"""// GERADO por tools/icons/build_atlas.py — não edite à mão.
// Registro central dos ícones em pixel art do jogo. Cada nome aponta pro PNG
// individual (file) e pra casa dele no atlas sheet.png (x, y), que é o que a página carrega.
window.ICON_SHEET='assets/icons/sheet.png?v={ver}';
window.ICON_N={N};window.ICON_COLS={COLS};
window.GAME_ASSETS={json.dumps(reg,ensure_ascii=False,separators=(',',':'))};
// ic('coin') → HTML do ícone; tamanho opcional 16 (padrão), 24, 32, 48 ou 64.
window.ic=function(k,sz,cls){{if(!GAME_ASSETS[k])return'';return'<i class="ic ic-'+k+(sz&&sz!==16?' s'+sz:'')+(cls?' '+cls:'')+'" aria-hidden="true"></i>'}};
// desenhar um ícone no canvas (mapa): icDraw(ctx,'coin',x,y,tamanho)
window.ICON_IMG=new Image();ICON_IMG.src=ICON_SHEET;
window.icDraw=function(g,k,x,y,s){{const a=GAME_ASSETS[k];if(!a||!ICON_IMG.complete||!ICON_IMG.naturalWidth)return false;const p=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(ICON_IMG,a.x*{N},a.y*{N},{N},{N},Math.round(x),Math.round(y),s,s);g.imageSmoothingEnabled=p;return true}};
"""
open(os.path.join(D,'icons.js'),'w').write(js)
css=[f"/* GERADO por tools/icons/build_atlas.py — não edite à mão. */",
 f".ic{{--is:16px;display:inline-block;width:var(--is);height:var(--is);flex:none;vertical-align:-3px;background:url(sheet.png?v={ver}) no-repeat;background-size:calc(var(--is)*{COLS}) auto;background-position:calc(var(--ix)*var(--is)*-1) calc(var(--iy)*var(--is)*-1);image-rendering:pixelated}}",
 ".ic.s24{--is:24px;vertical-align:-6px}.ic.s32{--is:32px;vertical-align:-9px}.ic.s48{--is:48px}.ic.s64{--is:64px}"]
for k,a in reg.items():css.append(f".ic-{k}{{--ix:{a['x']};--iy:{a['y']}}}")
open(os.path.join(D,'icons.css'),'w').write('\n'.join(css)+'\n')
print(len(reg),'ícones no atlas',sheet.size)
