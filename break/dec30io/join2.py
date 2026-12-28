# Dec 30: new intro + message (from 14.2 s) + new outro. Only the first and last chunks are re-encoded.
import subprocess,re,os
FF=r"C:\Users\onida\ClaudeWork\fire60\bin\ffmpeg.exe"
CUT,INTRO,XF,OUTRO,NB=14.2,18.0,.6,25.0,2263.58
AL=2.15  # Pastor is already speaking at 12.1 s, under the title
def run(*a): subprocess.run([FF,'-y','-v','error',*a],check=True)
def dur(p):
    h,m,s=re.search(r'Duration: (\d+):(\d+):([\d.]+)',subprocess.run([FF,'-i',p],capture_output=True,text=True,errors='ignore').stderr).groups();return int(h)*3600+int(m)*60+float(s)
ENC=["-c:v","h264_nvenc","-preset","p5","-tune","hq","-rc","vbr","-cq","20","-b:v","0","-maxrate","16M","-bufsize","32M","-g","120","-bf","2","-spatial-aq","1","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-color_range","tv","-video_track_timescale","15360"]
N="fps=60,setpts=PTS-STARTPTS,format=yuv420p,settb=1/15360,setsar=1"
q0,w9='../break-dec30/q0.mp4','w9.mp4'
tail=NB-(dur('Remember-To-Thank-God-38min.mp4')-dur(w9))
run('-i','io/intro.mp4','-ss',str(CUT),'-i',q0,'-filter_complex',f'[0:v]{N}[a];[1:v]{N}[b];[a][b]xfade=transition=fade:duration={XF}:offset={INTRO-XF}[v]','-map','[v]',*ENC,'head.mp4')
run('-t',f'{tail:.4f}','-i',w9,'-i','io/outro.mp4','-filter_complex',f'[0:v]{N}[a];[1:v]{N}[b];[a][b]xfade=transition=fade:duration={XF}:offset={tail-XF:.4f}[v]','-map','[v]',*ENC,'tail.mp4')
L=open('list.txt').read().split('\n');L=[x for x in L if x.strip()]
assert 'q0.mp4' in L[0] and 'w9.mp4' in L[-1]
L[0]="file 'head.mp4'";L[-1]="file 'tail.mp4'";open('list2.txt','w').write('\n'.join(L))
S=INTRO-XF;E=S+NB-CUT-XF  # message sound starts at S, outro starts at E
A="aformat=channel_layouts=stereo:sample_fmts=fltp:sample_rates=48000"
run('-i','final38.m4a','-i','io/mi.m4a','-i','io/mo.m4a','-filter_complex',
 f"[0:a]atrim={CUT-AL}:{NB},asetpts=PTS-STARTPTS,{A},afade=t=in:d=0.6,afade=t=out:st={NB-CUT+AL-1:.3f}:d=1,adelay={int((S-AL)*1000)}:all=1[m];[1:a]{A},afade=t=out:st=14.4:d=2[i];[2:a]{A},adelay={int(E*1000)}:all=1[o];[m][i][o]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.89:level=0[q]",
 '-map','[q]','-c:a','aac','-b:a','256k','final-io.m4a')
OUT='Remember-To-Thank-God-INTRO.mp4'
run('-f','concat','-safe','0','-i','list2.txt','-i','final-io.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',OUT)
print('lengths',dur(OUT),dur('final-io.m4a'),'outro at',E)
for n,t in (('a',16.5),('b',E-2)): run('-ss',f'{t:.2f}','-t','5','-i',OUT,'-vf','fps=4,scale=320:-1,tile=5x4','-frames:v','1',f'join_{n}.jpg')
run('-i',OUT,'-vf','scale=960:-2,fps=30','-c:v','h264_nvenc','-cq','31','-b:v','0','-c:a','aac','-b:a','96k','-movflags','+faststart','phone-io.mp4')
open('io.done','w').write('OK');print('ALLDONE')
