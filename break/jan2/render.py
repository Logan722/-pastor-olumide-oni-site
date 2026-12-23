import numpy as np,cv2,subprocess,sys,json,cut
cv2.setNumThreads(2)
W,H,R=1920,1080,30
# (source start, end) of every kept piece; None = drawn card
SEG=[('v',1567.0,1571.75),('title',0,4.2),('v',772.35,1667.75),('v',1670.55,1891.9),('v',2674.55,2682.5),('v',2684.85,2695.95),('v',2702.5,2704.9),('v',2883.6,2894.3),('end',0,14)]
OUT=[];o=0
for k,a,b in SEG: n=round((b-a)*R);OUT.append((k,a,o,n));o+=n
TOT=o
C=[('c01',812,826),('c02',951.5,963),('c03',1024,1034),('c04',1085.8,1106),('c05',1158.5,1171),('c06',1256,1270),('c07',1293.5,1306),('c08',1343,1357),('c09',1392.5,1406),('c10',1532.5,1544),('c11',1578.8,1599),('c12',1607.8,1621),('c13',1686.5,1701),('c14',1868.5,1881),('c15',2674.5,2705),('c16',2883.6,2895)]
w=json.load(open('words.json'));st=[w[i][0] for i in range(1,len(w)) if w[i-1][1].strip().endswith(('.','?'))]
# framing: door-and-words when a card is up; otherwise change at sentence starts, never on a fixed beat
CH=[];rng=np.random.default_rng(3);last=772.35;seq=['B','A','C','B','C','A'];i=0
ev=sorted([(a,'A') for _,a,b in C]+[(b,'N') for _,a,b in C])
cur=772.35
while cur<1892:
    CH.append((cur,seq[i%6]));i+=1;t=cur+rng.uniform(17,34);n=[s for s in st if s>=t];cur=n[0]-.06 if n else 9999
def frame(t):
    for n,a,b in C:
        if a-.01<=t<b: return 'A',(n,a,b)
    if t<772 and t>1500 or t>2600: return 'A',None
    m='B'
    for a,k in CH:
        if a<=t: m=k
    return m,None
BG=cv2.imread('k/bgw.jpg')
# zoom of Pastor, his centre on screen, wall zoom, door centre on screen
F={'A':(1.268,1330,1.0,1330),'B':(1.30,960,1.12,960),'C':(1.52,960,1.36,960)}
def wall(z,dc):
    M=np.float32([[z,0,dc-z*(1330+340)],[0,z,H-z*1400]]);return cv2.warpAffine(BG,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
WL={k:wall(v[2],v[3]) for k,v in F.items()}
lut=np.dstack([np.clip(np.arange(256)*1.12*k,0,255).astype(np.uint8)[None] for k in (.93,1,1.06)])
def put(b,c,a,z,cx):
    M=np.float32([[z,0,cx-755*z],[0,z,H-834*z]])
    c=cv2.warpAffine(cv2.LUT(c,lut),M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);a=cv2.warpAffine((a*255).astype(np.uint8),M,(W,H),flags=cv2.INTER_LINEAR)
    a=cv2.merge([a]*3);return cv2.add(cv2.multiply(c,a,scale=1/255),cv2.multiply(b,255-a,scale=1/255))
IM={}
def img(n):
    if n not in IM:
        i=cv2.imread(f'k/{n}.png',-1);x,y,ww,hh=cv2.boundingRect(i[...,3]);i=i[y:y+hh,x:x+ww].copy();a=i[...,3:].astype(np.uint16);i[...,:3]=(i[...,:3]*a+127)//255;IM[n]=(i,x,y)
    return IM[n]
def text(f,n,age,left):
    s,x,y=img(n);k=float(np.clip(min((age-.15)/.55,left/.35),0,1))
    if k<=0: return f
    y+=int(round(22*(1-min(1,max(0,(age-.15)/.55)))**3));s=cv2.convertScaleAbs(s,alpha=k) if k<1 else s
    r=f[y:y+s.shape[0],x:x+s.shape[1]];s=s[:r.shape[0],:r.shape[1]];ia=cv2.cvtColor(255-s[...,3],cv2.COLOR_GRAY2BGR);r[:]=cv2.add(cv2.multiply(r,ia,scale=1/255),s[...,:3]);return f
def comp(t,c,a):
    m,cd=frame(t);z,cx,_,_=F[m];f=put(WL[m].copy(),c,a,z,cx)
    if cd: f=text(f,cd[0],t-cd[1],cd[2]-t)
    return f
def still(k,t,d):
    z=1+.05*t/d;f=wall(z,1330);f=text(f,k,t,99)
    if k=='end' and t>d-1: f=cv2.convertScaleAbs(f,alpha=max(0,d-t))
    return f
def grab(a,n):
    d=subprocess.Popen([cut.FF,"-v","error","-ss",f"{a:.4f}","-i",cut.S,"-vf","fps=30","-frames:v",str(n),"-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE,bufsize=1<<24)
    for _ in range(n):
        b=d.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        yield np.frombuffer(b,np.uint8).reshape(H,W,3)
    d.stdout.close();d.wait()
if __name__=='__main__':
    if sys.argv[1]=='sheet':
        T=[1568,-1,775,800,815,860,955,1028,1095,1165,1200,1262,1300,1350,1400,1460,1538,1590,1612,1640,1692,1740,1800,1875,1888,2680,2690,2890,-2];S=[]
        for t in T:
            if t<0: f=still('title' if t==-1 else 'end',3,4.2 if t==-1 else 14)
            else:
                cut.PL=cut.HL=None;c,a=cut.matte(next(grab(t,1)));f=comp(t,c,a)
            S.append(cv2.resize(f,(480,270),interpolation=cv2.INTER_AREA))
        while len(S)%5: S.append(S[0]*0)
        cv2.imwrite('sheet2.jpg',np.vstack([np.hstack(S[i:i+5]) for i in range(0,len(S),5)]),[1,88]);print('TOT',TOT,TOT/R,[(k,o/R) for k,_,o,_ in OUT]);sys.exit()
    A,B,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];B=min(B,TOT)
    e=subprocess.Popen([cut.FF,"-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s","1920x1080","-r","30","-i","-","-vf","cas=0.35,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","h264_nvenc","-preset","p5","-rc","vbr","-cq","19","-b:v","0","-maxrate","14M","-bufsize","28M","-g","60","-bf","2","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-video_track_timescale","15360",out],stdin=subprocess.PIPE)
    done=0
    for k,s0,o0,n in OUT:
        i0,i1=max(A,o0),min(B,o0+n)
        if i0>=i1: continue
        if k!='v':
            for i in range(i0,i1): e.stdin.write(still(k,(i-o0)/R,n/R).tobytes());done+=1
            continue
        cut.PL=cut.HL=None;P=None;wu=10;t0=s0+(i0-o0)/R;m=0;f=None
        for q,fr in enumerate(grab(t0-wu/R,i1-i0+wu)):
            c,a=cut.matte(fr);P=a if P is None else np.where(np.abs(a-P)>.5,a,P*.5+a*.5).astype(np.float32)
            if q<wu: continue
            f=comp(t0+(q-wu)/R,c,P);e.stdin.write(f.tobytes());m+=1;done+=1
            if done%600==0: print(A+done,flush=True)
        for _ in range(i1-i0-m): e.stdin.write(f.tobytes());done+=1;print('PAD',flush=True)
    e.stdin.close();e.wait();print('PARTDONE',A,B,done,e.returncode,flush=True)
