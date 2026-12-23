import sys,json,subprocess,numpy as np,cv2,cut
cv2.setNumThreads(2);R=30;W,H=1080,1920
C={c['n']:c for c in json.load(open('v5/clips.json',encoding='utf-8'))}
MAP=[(1567.0,1571.75,0),(772.35,1667.75,8.933333),(1670.55,1891.9,904.333333),(2674.55,2682.5,1125.7),(2684.85,2695.95,1133.633333),(2702.5,2704.9,1144.733333)]
def out(t):
    for a,b,o in MAP[1:]:
        if a-.01<=t<=b+.01: return t-a+o
def pre(p):
    i=cv2.imread(p,-1);x,y,w,h=cv2.boundingRect(i[...,3]);i=i[y:y+h,x:x+w].copy();a=i[...,3:].astype(np.uint16);i[...,:3]=(i[...,:3]*a+127)//255;return i,x,y
def over(f,q,k=1.,dy=0):
    s,x,y=q;y+=dy
    if k<=0: return
    if k<1: s=cv2.convertScaleAbs(s,alpha=k)
    r=f[y:y+s.shape[0],x:x+s.shape[1]];ia=cv2.cvtColor(255-s[...,3],cv2.COLOR_GRAY2BGR);r[:]=cv2.add(cv2.multiply(r,ia,scale=1/255),s[...,:3])
lut=np.dstack([np.clip(np.arange(256)*1.12*k,0,255).astype(np.uint8)[None] for k in (.93,1,1.06)])
def go(n,only=None):
    c=C[n];bg=cv2.imread(f'v5/bg{n}.png');top=pre(f'v5/top{n}.png');cp=[pre(f'v5/c{n}_{i}.png') for i in range(len(c['c'])+1)]
    nf=[round((b-a)*R) for a,b in c['p']];tot=sum(nf)
    fc=[];
    for i,(a,b) in enumerate(c['p']): o=out(a);d=nf[i]/R;fc.append(f"[1:a]atrim={o:.4f}:{o+d:.4f},asetpts=N/SR/TB,afade=t=in:d=0.03,afade=t=out:st={d-.05:.3f}:d=0.05[a{i}]")
    fc=';'.join(fc)+';'+''.join(f'[a{i}]' for i in range(len(nf)))+f"concat=n={len(nf)}:v=0:a=1,apad=pad_dur=1.6[o]"
    e=None if only is not None else subprocess.Popen([cut.FF,"-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s","1080x1920","-r","30","-i","-","-i","final.m4a","-filter_complex",fc,"-map","0:v","-map","[o]","-shortest","-vf","cas=0.35,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","h264_nvenc","-preset","p5","-rc","vbr","-cq","20","-b:v","0","-maxrate","12M","-bufsize","24M","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-c:a","aac","-b:a","192k","-movflags","+faststart",f"clip{n}.mp4"],stdin=subprocess.PIPE)
    g=0;last=None
    def draw(cc,a,t,q=False):
        z=1.45+.04*min(1,t/12);f=bg.copy();M=np.float32([[z,0,540-755*z],[0,z,1402-834*z]])
        cc=cv2.warpAffine(cv2.LUT(cc,lut),M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=cv2.merge([cv2.warpAffine((a*255).astype(np.uint8),M,(W,H))]*3)
        f=cv2.add(cv2.multiply(cc,m,scale=1/255),cv2.multiply(f,255-m,scale=1/255));over(f,top)
        if q: over(f,cp[-1],min(1,(t-c['d'])/.25));return f
        for i,(s,x,_) in enumerate(c['c']):
            if s<=t<x: over(f,cp[i],min(1,(t-s)/.12+.3),int(10*(1-min(1,(t-s)/.15))));break
        return f
    for (a,b),n0 in zip(c['p'],nf):
        cut.PL=cut.HL=None;P=None;wu=8;st=a-wu/R;cnt=n0+wu
        if only is not None: st=a+only-wu/R;cnt=wu+1
        d=subprocess.Popen([cut.FF,"-v","error","-ss",f"{st:.4f}","-i",cut.S,"-vf","fps=30","-frames:v",str(cnt),"-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE,bufsize=1<<24)
        for q in range(cnt):
            r=d.stdout.read(1920*1080*3)
            if len(r)==1920*1080*3:
                cc,al=cut.matte(np.frombuffer(r,np.uint8).reshape(1080,1920,3));P=al if P is None else np.where(np.abs(al-P)>.5,al,P*.5+al*.5).astype(np.float32)
            if q<wu: continue
            if only is not None: return draw(cc,P,only)
            e.stdin.write(draw(cc,P,g/R).tobytes());g+=1
        d.stdout.close();d.wait()
    for k in range(45): e.stdin.write(draw(cc,P,c['d']+k/R,True).tobytes())
    e.stdin.close();print('CLIP',n,(tot+45)/R,e.wait(),flush=True)
if sys.argv[1]=='sheet':
    S=[cv2.resize(go(n,o),(432,768),interpolation=cv2.INTER_AREA) for n,o in ((1,5.2),(2,16.9),(3,14.),(4,6.),(5,1.5))];cv2.imwrite('vs.jpg',np.hstack(S))
else:
    for n in map(int,sys.argv[1:]): go(n)
