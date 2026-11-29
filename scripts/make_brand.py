"""Draw the Importable Recipes icon (recipe card + import arrow). Run: python3 scripts/make_brand.py"""
from PIL import Image, ImageDraw, ImageFilter
S=2048
def grad(w,h,c1,c2):
    g=Image.new("RGBA",(w,h)); d=ImageDraw.Draw(g)
    for y in range(h):
        t=y/(h-1); d.line([(0,y),(w,y)],fill=tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3))+(255,))
    return g
img=Image.new("RGBA",(S,S),(0,0,0,0))
mask=Image.new("L",(S,S),0); ImageDraw.Draw(mask).rounded_rectangle([0,0,S-1,S-1],radius=440,fill=255)
img.paste(grad(S,S,(70,168,138),(34,112,118)),(0,0),mask)
# card shadow
sh=Image.new("RGBA",(S,S),(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([470,400,1530,1700],radius=110,fill=(0,40,40,110))
sh=sh.filter(ImageFilter.GaussianBlur(40)); img.alpha_composite(sh,(20,40))
d=ImageDraw.Draw(img)
# recipe card
d.rounded_rectangle([460,360,1520,1660],radius=110,fill=(255,247,232))
# title bar + bowl
d.rounded_rectangle([600,500,1380,700],radius=60,fill=(242,182,120))
d.chord([840,470,1140,680],0,180,fill=(255,247,232))
d.rounded_rectangle([810,560,1170,590],radius=15,fill=(255,247,232))
for x in (920,990,1060):
    d.rounded_rectangle([x-10,520,x+10,548],radius=10,fill=(255,247,232))
# lines: bullet + text
for i,y in enumerate(range(830,1500,165)):
    d.ellipse([610,y-30,670,y+30],fill=(70,168,138))
    w=1380 if i%2==0 else 1250
    d.rounded_rectangle([720,y-24,w,y+24],radius=24,fill=(214,196,172))
# import badge
cx,cy,r=1500,1520,330
d.ellipse([cx-r-30,cy-r-30,cx+r+30,cy+r+30],fill=(255,247,232))
d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(232,110,60))
w=70
d.rounded_rectangle([cx-w,cy-200,cx+w,cy+60],radius=40,fill=(255,255,255))
d.polygon([(cx-190,cy+10),(cx+190,cy+10),(cx,cy+210)],fill=(255,255,255))
from pathlib import Path
root = Path(__file__).resolve().parent.parent
brand = root / "custom_components/recipes/brand"
for path, size in [(brand / "icon.png", 256), (brand / "icon@2x.png", 512), (brand / "logo.png", 256),
                   (brand / "logo@2x.png", 512), (root / "docs/logo.png", 160), (root / "browser-extension/icon.png", 128)]:
    img.resize((size, size), Image.LANCZOS).save(path)
