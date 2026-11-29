#!/usr/bin/env python3
"""講座用：スクショに赤枠とオレンジのラベルを付け、個人情報をモザイクにする。
使い方:
  python3 tools/annot.py 元.jpg 出力.jpg --boxes '[[x0,y0,x1,y1,"ラベル","b"],...]' [--crop x0,y0,x1,y1] [--pad 120] [--mos '[[x0,y0,x1,y1]]'] [--scale 1]
  座標はスクショの画素。--crop が無いときは、枠の範囲に --pad を足して自動で切り抜く。
  ラベル位置: b=下 t=上 r=右 l=左（ラベル無しは "" と null）"""
import json,argparse,os
from PIL import Image,ImageDraw,ImageFont
FONTS=['/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','/System/Library/Fonts/ヒラギノ角ゴシック W8.ttc','C:/Windows/Fonts/meiryob.ttc']
def font(sz):
    for f in FONTS:
        if os.path.exists(f): return ImageFont.truetype(f,sz)
    return ImageFont.load_default()
def mosaic(im,box,k=12):
    x0,y0,x1,y1=[int(v) for v in box]; reg=im.crop((x0,y0,x1,y1)); w,h=reg.size
    reg=reg.resize((max(1,w//k),max(1,h//k))).resize((w,h),Image.NEAREST); im.paste(reg,(x0,y0))
def make(src,out,crop=None,boxes=(),mos=(),scale=None,minw=1100,pad=120):
    im=Image.open(src).convert('RGB')
    for b in mos: mosaic(im,b)
    if not crop and boxes:
        xs=[b[0] for b in boxes]+[b[2] for b in boxes]; ys=[b[1] for b in boxes]+[b[3] for b in boxes]
        crop=(max(0,min(xs)-pad*2),max(0,min(ys)-pad),min(im.width,max(xs)+pad*2),min(im.height,max(ys)+pad))
    if crop: ox,oy=crop[0],crop[1]; im=im.crop(tuple(int(v) for v in crop))
    else: ox=oy=0
    s=scale or max(1,minw/im.width)
    if s!=1: im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
    d=ImageDraw.Draw(im); lw=max(4,int(5*im.width/1100)); fs=max(26,int(30*im.width/1100)); ft=font(fs)
    for (x0,y0,x1,y1,label,pos) in boxes:
        X0,Y0,X1,Y1=[(v-o)*s for v,o in zip((x0,y0,x1,y1),(ox,oy,ox,oy))]
        d.rounded_rectangle([X0-6,Y0-6,X1+6,Y1+6],radius=10,outline='#ff3b30',width=lw)
        if label:
            tw=d.textlength(label,font=ft); ph=fs+16; pw=tw+32
            lx,ly={'b':(X0,Y1+14),'t':(X0,Y0-14-ph),'r':(X1+16,(Y0+Y1)/2-ph/2)}.get(pos,(X0-16-pw,(Y0+Y1)/2-ph/2))
            lx=max(6,min(im.width-pw-6,lx)); ly=max(6,min(im.height-ph-6,ly))
            d.rounded_rectangle([lx,ly,lx+pw,ly+ph],radius=ph/2,fill='#ff7a12',outline='white',width=3)
            d.text((lx+16,ly+6),label,font=ft,fill='white')
    im.save(out,quality=88); return im.size
if __name__=='__main__':
    a=argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('out')
    a.add_argument('--boxes',default='[]'); a.add_argument('--mos',default='[]'); a.add_argument('--crop'); a.add_argument('--scale',type=float); a.add_argument('--pad',type=int,default=120)
    o=a.parse_args()
    print(make(o.src,o.out,crop=[int(v) for v in o.crop.split(',')] if o.crop else None,boxes=json.loads(o.boxes),mos=json.loads(o.mos),scale=o.scale,pad=o.pad))
