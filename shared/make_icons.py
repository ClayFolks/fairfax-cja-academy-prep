from PIL import Image, ImageDraw, ImageFont
import os
NAVY=(15,23,42); NAVY2=(23,37,64); GOLD=(201,162,74); GOLD2=(226,196,120); WHITE=(241,245,249)
SERIF="/usr/share/fonts/truetype/sand-box/google/Libre Baskerville/LibreBaskerville-VariableFont_wght.ttf"
SANS="/usr/share/fonts/truetype/sand-box/google/Source Sans 3/SourceSans3-VariableFont_wght.ttf"
def font(p,s,w=None):
    f=ImageFont.truetype(p,s)
    if w:
        try: f.set_variation_by_axes([w])
        except Exception: pass
    return f
def icon(size, maskable=False, bg=True):
    S=size*4
    im=Image.new("RGBA",(S,S),(0,0,0,0))
    d=ImageDraw.Draw(im)
    if bg: d.rectangle([0,0,S,S],fill=NAVY)
    scale=0.62 if maskable else 0.80
    w=S*scale; h=w*1.12
    cx=S/2; top=(S-h)/2
    left=cx-w/2; right=cx+w/2
    # shield polygon
    pts=[(left,top),(right,top),(right,top+h*0.55),(cx,top+h),(left,top+h*0.55)]
    d.polygon(pts,fill=NAVY2,outline=GOLD)
    lw=max(4,int(S*0.018))
    d.line(pts+[pts[0]],fill=GOLD,width=lw,joint="curve")
    inset=w*0.07
    pts2=[(left+inset,top+inset),(right-inset,top+inset),(right-inset,top+h*0.55-inset*0.3),(cx,top+h-inset*1.4),(left+inset,top+h*0.55-inset*0.3)]
    d.line(pts2+[pts2[0]],fill=GOLD2,width=max(2,int(S*0.006)),joint="curve")
    f=font(SERIF,int(w*0.40),700)
    t="VA"
    bb=d.textbbox((0,0),t,font=f)
    d.text((cx-(bb[2]-bb[0])/2-bb[0], top+h*0.40-(bb[3]-bb[1])/2-bb[1]),t,font=f,fill=WHITE)
    f2=font(SANS,int(w*0.105),700)
    t2="ACADEMY PREP"
    bb=d.textbbox((0,0),t2,font=f2)
    d.text((cx-(bb[2]-bb[0])/2-bb[0], top+h*0.66-(bb[3]-bb[1])/2-bb[1]),t2,font=f2,fill=GOLD2)
    # gold rule
    d.line([(cx-w*0.22,top+h*0.565),(cx+w*0.22,top+h*0.565)],fill=GOLD,width=max(2,int(S*0.006)))
    return im.resize((size,size),Image.LANCZOS)
out="pwa/icons"
icon(192).save(f"{out}/icon-192.png")
icon(512).save(f"{out}/icon-512.png")
icon(512,maskable=True).save(f"{out}/icon-maskable-512.png")
icon(180).save(f"{out}/apple-touch-icon.png")
icon(32).save(f"{out}/favicon-32.png")
icon(1024).save("mobile/assets/icon.png")
icon(1024,maskable=True,bg=False).save("mobile/assets/adaptive-icon.png")
# splash
W,H=1284,2778
sp=Image.new("RGB",(W,H),NAVY)
ic=icon(560)
sp.paste(ic,(W//2-280,H//2-420),ic)
d=ImageDraw.Draw(sp)
f=font(SERIF,84,700); t="VA Academy Prep"
bb=d.textbbox((0,0),t,font=f); d.text(((W-(bb[2]-bb[0]))/2,H//2+220),t,font=f,fill=WHITE)
f=font(SANS,40,600); t="Unofficial Study & Schedule Companion"
bb=d.textbbox((0,0),t,font=f); d.text(((W-(bb[2]-bb[0]))/2,H//2+350),t,font=f,fill=GOLD2)
sp.save("mobile/assets/splash.png")
print("icons ok")
