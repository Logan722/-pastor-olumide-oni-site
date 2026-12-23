# vertical clips: python clips.py <n>|test|text
import numpy as np,cv2,json,subprocess,sys,math
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter1d
cv2.setNumThreads(3)
FF=r"C:\Users\onida\ClaudeWork\fire60\bin\ffmpeg.exe";SRC=r"..\break-src\rPFN1FBtwps.mp4";W,H,FPS=1080,1920,30
GR="curves=all='0/0 0.12/0.17 0.3/0.42 0.55/0.66 0.85/0.9 1/1',eq=saturation=1.12:contrast=1.03,colorbalance=rm=.03:bm=-.03"
SEG={1:[(850.35,854.35),(837.38,849.55)],2:[(723.70,751.20)],3:[(952.25,981.50)],4:[(986.84,1016.50)],5:[(1134.88,1150.76)],
6:[(1176.45,1187.80),(1193.38,1204.02),(1205.50,1219.95),(1226.95,1283.0)],7:[(1278.10,1292.0),(1299.10,1361.05)]}
CROWD=[(1143.7,1150.8,'p2'),(1240.3,1257,'p9'),(1257,1273.5,'p4'),(1315.5,1324.0,'p11'),(1362.5,1373.9,'p2')]
FIX={'god':'God',"god's":"God's",'jesus':'Jesus','lord':'Lord','christ':'Christ','i':'I',"i'm":"I'm","i've":"I've"}
HE={1:1,2:1,3:0,4:0,5:0,6:0,7:0}
AT={1279.0:None}
WORDS=[w for d in map(json.loads,open('tr.jsonl',encoding='utf-8')) for w in d['w']]
def words(n):
    o=[];off=0;new=True
    for a,b in SEG[n]:
        for s,e,w in WORDS:
            if s>=a-.12 and e<=b+.12 and s<b-.05:
                w=w.strip();c=w.strip('.,?!').lower();p=w[len(w.rstrip('.,?!')):]
                w=FIX.get(c,c)
                if HE[n] and c in('him','he','his'): w=w.capitalize()
                if n==7 and abs(s-1286.40)<.05: w='her'
                if n==7 and c=='his': w='His' if s>1340 else 'his'
                if new or (n in(6,7) and False): w=w[0].upper()+w[1:]
                new=p in('.','?','!');o.append([off+s-a,off+e-a,w+p])
        off+=b-a;new=new or True
    return o,off
TXT={1:"If you are not grateful, / you cannot be faithful. / You need to remember / to thank Him. / To remember and / thank Him simply means / you are a grateful person. / And if you are / not grateful, / you cannot be faithful.",
2:"There is nothing / God cannot control, / but there is nothing / that can control God. / There is nothing / God cannot change, / but God changes not. / There is nothing that God / cannot turn around, / but there is nothing / anybody can do / to reduce God / or hurt ~ God. / That is why you must / remember to thank Him / despite your condition, / your situation.",
3:"Inside God's mercy is hope / for a new beginning. / Inside God's mercy / is the demonstration / of God's power. / Inside God's mercy / you can see tomorrow, / you can possess / your possession / when you enter / into your tomorrow. / Enemy may think anything. / Enemy may say anything. / Enemy may decide / to do anything. / But if you are / enjoying God's mercy, / there is no devil / that can kill you / before your time.",
4:"Say, Lord, / I may not have / everything now, / but I thank You / because You preserve my life. / I thank You / because I'm a living soul. / Because I'm a living soul, / I know that my tomorrow / is going to be wonderful. / My tomorrow / is going to be glorious. / I may not have this now, / but I know having You / means so much to me. / I know that I have You. / I can have anything. / Therefore, I thank You.",
5:"Anytime you are rejoicing, / your enemy must cry. / Anytime you are celebrating / the faithfulness / of Jesus Christ, / your enemy must be / put to shame. / Therefore, make up your mind / to thank God all the time / so that the devil / can be put to shame / for your sake.",
6:"She used to come / with a child / on the wheelchair. / According to the / medical doctor, / the child had / about 26 diseases. / 26 diseases. / She cannot see. / She cannot walk. / She cannot do anything / on her own. / A lot of problems. / But the woman / made up her mind / that she must come / to church all the time. / A time came that / her friend advised her, / throw this thing away. / Maybe God has / given you others, / but you have four. / Apart from this one, / throw this thing away. / She said, no, / I know this story / will change to glory one day. / She continued to come, beloved. / After three years, I think, / she was right there / in her living room. / She was thanking God. / She was praising God. / She was giving glory / to the Almighty God, / dancing, jubilating. / Even though there is / nothing to rejoice for. / There is nothing that / she can see that can / give her happiness or joy / that is not in her hands, / because look at her child. / Her child, she's still there. / She cannot walk, / but this woman / made up her mind that / she wants to thank the Lord / all the time. / She wants to celebrate / the faithfulness of Jesus, / and she started / thanking the Lord. / She started celebrating / the faithfulness of Jesus. / All of a sudden, / she stopped. / She cannot sing again. / She cannot thank God again. / She said she saw somebody / who walked through the wall.",
7:"She said she saw somebody / who walked through the wall, / very tall, / and that fellow / said unto her, / I am pleased / for your faith. / I have come / to heal your daughter. / I'm the Son of God. / I'm the Son of God. / I've come to heal / your daughter. / And that person spread / His right hand / towards the child. / That was all. / The person disappeared. / The woman began to shout, / what happened? / I saw somebody. / I saw somebody. / She ran to the wheelchair / where her child was located. / She said, / what is going on? / What happened? / What happened? / She discovered that / she began to move / her leg gradually. / Oh, something has happened. / I saw Jesus just now. / Not up to two seconds. / I saw Jesus. / She said this. / She said this. / She began to jubilate. / She began to sing. / She began to dance. / Beloved, after a month, / God started His wonder again. / Things began to change. / Things began to change. / After several months, / the child was / completely healed. / She's somewhere in / Republic of Ireland now, / Dublin, / blessed with five children."}
def chunks(n):
    ws,_=words(n);out=[];i=0;tx=[c.split() for c in TXT[n].split(' / ')]
    N=sum(map(len,tx))
    if N!=len(ws): raise SystemExit(f'clip {n}: {N} words written, {len(ws)} heard: '+' '.join(w[2] for w in ws))
    key=lambda q:''.join(z for z in q.lower() if z.isalnum())
    for c in tx:
        g=[]
        for w in c:
            if key(w) and key(w)!=key(ws[i][2]): print('differs',n,round(ws[i][0],1),ws[i][2],'->',w)
            if w!='~': g.append([ws[i][0],ws[i][1],w])
            elif g: g[-1][1]=ws[i][1]
            i+=1
        out.append(g)
    return out
if len(sys.argv)>1 and sys.argv[1]=='text':
    for n in SEG: print(n,round(words(n)[1],1),' / '.join(' '.join(w[2] for w in c) for c in chunks(n)))
    sys.exit()
F=ImageFont.truetype('v/pf.ttf',88)
def tl(s): return F.getlength(s)
def cap(c,hi):
    ws=[w[2] for w in c];best=None
    if tl(' '.join(ws))<=780: L=[ws]
    else:
        L=min(([ws[:k],ws[k:]] for k in range(1,len(ws))),key=lambda z:max(tl(' '.join(q)) for q in z)+(60 if len(z[1])==1 else 0))
    m=max(tl(' '.join(q)) for q in L);f=F if m<=960 else ImageFont.truetype('v/pf.ttf',int(88*960/m))
    im=Image.new('RGBA',(W,300),(0,0,0,0));d=ImageDraw.Draw(im);k=0;y=22+(56 if len(L)==1 else 0)
    for q in L:
        x=W/2-f.getlength(' '.join(q))/2
        for w in q: d.text((x,y),w,font=f,fill='#ffc3a8' if k==hi else '#ffffff',stroke_width=5,stroke_fill='#0a1530');x+=f.getlength(w+' ');k+=1
        y+=114
    return pre(np.array(im)[...,[2,1,0,3]])
def pre(i):
    a=i[...,3:].astype(np.uint16);i=i.copy();i[...,:3]=(i[...,:3]*a+127)//255;return i
def load(p): return pre(cv2.imread(p,-1))
def over(d,s,x=0,y=0,k=1.):
    r=d[y:y+s.shape[0],x:x+s.shape[1]];s=cv2.convertScaleAbs(s,alpha=k) if k<.999 else s
    r[:]=cv2.add(cv2.multiply(r,cv2.cvtColor(255-s[...,3],cv2.COLOR_GRAY2BGR),scale=1/255),s[...,:3])
BG=cv2.imread('v/bg.jpg');cx=np.load('cx.npy');I=np.arange(len(cx));ok=~np.isnan(cx);cx=np.interp(I,I[ok],cx[ok])
FY,FH,CW,CHH,CY=330,900,768,640,42
A=np.full((FH,W),255,np.uint8)
for y in range(90): A[y]=A[FH-1-y]=int(255*y/90)
A3=cv2.cvtColor(A,cv2.COLOR_GRAY2BGR)
def path(a,b):
    v=cx.copy();i,j=int(a*5),int(b*5)+1;v[i:j]=gaussian_filter1d(np.median(np.stack([np.roll(cx[i:j],k) for k in(-1,0,1)]),0),9,mode='nearest');return v
PH={};RIGHT=('p2',)
def photo(n):
    if n not in PH:
        q=cv2.imread(f'k/{n}.webp',-1);s=min(860/q.shape[0]*1.15,1000/q.shape[1]);q=cv2.resize(q,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)[:850].copy()
        h=q.shape[0]
        for y in range(90): q[h-1-y,:,3]=(q[h-1-y,:,3]*(y/90)).astype(np.uint8)
        PH[n]=pre(q)
    return PH[n]
def compose(fr,t,v,hook,tc,clipT):
    f=BG[:, int(40+38*math.sin(clipT/9)):][:,:W].copy();c=[x for x in CROWD if x[0]-.04<=t<x[1]+.04]
    if c: q=photo(c[0][2]);over(f,q,W-q.shape[1] if c[0][2] in RIGHT else (W-q.shape[1])//2,FY+FH-q.shape[0])
    else:
        x=min(max(np.interp(t*5,I,v)-CW/2,2),1692-CW);z=W/CW
        g=cv2.warpAffine(fr,np.float32([[z,0,-x*z],[0,z,-CY*z]]),(W,FH),flags=cv2.INTER_CUBIC)
        r=f[FY:FY+FH];r[:]=cv2.add(cv2.multiply(g,A3,scale=1/255),cv2.multiply(r,255-A3,scale=1/255))
    over(f,hook)
    if tc is not None: over(f,tc,0,1265)
    return f
def run(n,test=False):
    ch=chunks(n);dur=words(n)[1];OUTL=4.5;st=[]
    for i,c in enumerate(ch):
        for k,w in enumerate(c):
            e=c[k+1][0] if k+1<len(c) else min(w[1]+.5,ch[i+1][0][0] if i+1<len(ch) else dur)
            st.append((w[0],e,c,k))
    hook=load(f'v/h{n}.png');end=load('v/out6.png' if n==6 else 'v/out.png');cache={}
    def tcap(T):
        for a,e,c,k in st:
            if a<=T<e:
                if (id(c),k) not in cache: cache.clear();cache[(id(c),k)]=cap(c,k)
                return cache[(id(c),k)]
    if test:
        o=[]
        for T in ([.3,dur*.35,dur*.62,dur-.6] if n<6 else [30,55.5,70,80] if n==6 else [5,29,45,dur-.6]):
            off=0
            for a,b in SEG[n]:
                if T<off+b-a: t=a+T-off;break
                off+=b-a
            raw=subprocess.run([FF,"-v","error","-ss",str(t),"-i",SRC,"-frames:v","1","-vf",GR+",format=bgr24","-f","rawvideo","-"],capture_output=True).stdout
            o.append(cv2.resize(compose(np.frombuffer(raw,np.uint8).reshape(1080,1920,3),t,path(a,b),hook,tcap(T),T),(360,640),interpolation=cv2.INTER_AREA))
        return np.hstack(o)
    fc=';'.join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.02,afade=t=out:st={b-a-.03}:d=0.03[s{i}]" for i,(a,b) in enumerate(SEG[n]))
    fc+=';'+''.join(f'[s{i}]' for i in range(len(SEG[n])))+f"concat=n={len(SEG[n])}:v=0:a=1,highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[m];"
    fc+=''.join(f"sine=f={q}:r=48000:d=4.5[q{i}];" for i,q in enumerate((146.83,220,293.66,369.99)))+"[q0][q1][q2][q3]amix=4,lowpass=f=900,aecho=0.8:0.7:60|140:0.4|0.3,volume=-6dB,afade=t=in:d=0.5,afade=t=out:st=3:d=1.5,atrim=0:4.5,aformat=sample_rates=48000:channel_layouts=stereo[e];[m][e]concat=n=2:v=0:a=1[q]"
    subprocess.run([FF,"-y","-v","error","-i","audio.m4a","-filter_complex",fc,"-map","[q]","-c:a","aac","-b:a","192k",f"clip{n}.m4a"],check=True)
    enc=subprocess.Popen([FF,"-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i",f"clip{n}.m4a","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","h264_nvenc","-preset","p5","-tune","hq","-rc","vbr","-cq","19","-b:v","0","-maxrate","14M","-bufsize","28M","-g","60","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-color_range","tv","-c:a","copy","-shortest","-movflags","+faststart",f"clip{n}.mp4"],stdin=subprocess.PIPE)
    off=0;done=0;last=None
    for a,b in SEG[n]:
        v=path(a,b);N=round((off+b-a)*FPS)-done
        d=subprocess.Popen([FF,"-v","error","-ss",str(a),"-i",SRC,"-vf",f"fps={FPS},{GR},scale=in_color_matrix=bt709:in_range=tv,format=bgr24","-frames:v",str(N),"-f","rawvideo","-"],stdout=subprocess.PIPE,bufsize=1<<24);fr=None
        for i in range(N):
            r=d.stdout.read(1920*1080*3)
            if len(r)==1920*1080*3: fr=np.frombuffer(r,np.uint8).reshape(1080,1920,3)
            T=(done+i)/FPS;last=compose(fr,a+T-off,v,hook,tcap(T),T);enc.stdin.write(last.tobytes())
        d.stdout.close();d.wait();done+=N;off+=b-a
    for i in range(int(OUTL*FPS)):
        T=done/FPS+i/FPS;f=BG[:,int(40+38*math.sin(T/9)):][:,:W].copy();k=min(1,i/12);over(f,end)
        if k<1: f=cv2.addWeighted(f,k,last,1-k,0)
        enc.stdin.write(f.tobytes())
    enc.stdin.close();enc.wait();print('CLIPDONE',n,enc.returncode,flush=True)
if __name__=='__main__':
    if sys.argv[1]=='test': cv2.imwrite('ctest.jpg',np.vstack([np.hstack([run(n,True) for n in p]) for p in((1,2),(3,4),(5,6),(7,7))]))
    else: run(int(sys.argv[1]))
