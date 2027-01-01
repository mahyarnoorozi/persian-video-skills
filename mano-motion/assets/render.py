"""Render a single deterministic timeline into master + recording guide."""
from pathlib import Path
import base64,io,json,os,subprocess,sys,time,tempfile
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
out=root.parent/'خروجی'
timeline=json.loads((root/'timing.json').read_text(encoding='utf-8'))
fps=timeline['fps']; lead=3*fps
if not out.is_dir():raise SystemExit('Run build.py first.')
voice=None
if '--voice' in sys.argv:
    voice=Path(sys.argv[sys.argv.index('--voice')+1]).expanduser().resolve()
    probe=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','json',str(voice)],check=True,capture_output=True,text=True)
    duration=float(json.loads(probe.stdout)['format']['duration'])
    if duration>timeline['duration']+1/fps:raise SystemExit('Voice exceeds timeline; review timing before export.')
clean='--clean' in sys.argv

def encode(target,guide):
    filters='scale=iw:ih:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,'
    filters+=('split[top][cue];[top]crop=1080:1400:0:0[t];[cue]crop=1080:480:0:1920,pad=1080:520:0:0:color=0x20313b[c];[t][c]vstack,scale=720:1280' if guide else 'crop=1080:1920:0:0')
    args=['ffmpeg','-v','error','-y','-filter_threads','2','-f','image2pipe','-threads','2','-framerate',str(fps),'-vcodec','mjpeg','-i','pipe:0','-vf',filters,'-c:v','libx264','-preset','veryfast','-threads','3','-crf','21' if guide else '17','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',str(target)]
    return subprocess.Popen(args,stdin=subprocess.PIPE)

def export(grab):
    # Keep the different start times in independent pipes. Only mux after both close.
    names=['بدون-زیرنویس' if clean else 'فیلم','راهنمای-ضبط']
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        clips=[Path(tmp)/f'{i}.mp4' for i in range(2)]
        enc=[encode(path,i) for i,path in enumerate(clips)]
        try:
            for j in range(-lead,timeline['frames']):
                jpg=grab(j/fps)
                if j>=0:enc[0].stdin.write(jpg)
                enc[1].stdin.write(jpg)
        finally:
            for proc in enc:proc.stdin.close()
            status=[p.wait(timeout=30) for p in enc]
        if any(status):raise RuntimeError(status)
        for i,name in enumerate(names):
            target=Path(tmp)/(name+'.mp4')
            args=['ffmpeg','-v','error','-y','-i',str(clips[i]),'-i',str(out/'افکت‌ها.wav')]
            if voice:
                args+=['-i',str(voice),'-filter_complex',f'[1:a][2:a]amix=inputs=2:duration=longest:normalize=0,adelay={i*3000}:all=1[a]','-map','0:v','-map','[a]']
            else:args+=['-af',f'adelay={i*3000}:all=1']
            args+=['-t',str(timeline['duration']+i*3),'-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',str(target)]
            subprocess.run(args,check=True)
            target.replace(out/target.name)

def sheet(grab,folder):
    folder.mkdir(exist_ok=True,parents=True)
    shots=[(i,(r['start']+r['end']*2)/3) for i,r in enumerate(timeline['rows'])]
    shots+=[(str(n)+' fx',a+.33*d) for a,n,d in timeline['calls']]
    shots.append(('lead',-1.5))
    for start in range(0,len(shots),20):
        im=Image.new('RGB',(min(5,len(shots[start:start+20]))*240,((len(shots[start:start+20])+4)//5)*445),'#efefef');draw=ImageDraw.Draw(im)
        for i,(label,t) in enumerate(shots[start:start+20]):
            frame=Image.open(io.BytesIO(grab(t)));x=i%5*240;y=i//5*445
            img=frame.crop((0,0,1080,1920)) if t>0 else guide_image(frame)
            im.paste(img.resize((237,421),Image.Resampling.LANCZOS),(x,y+20));draw.text((x+7,y+2),f'{label}   {t:.2f}',fill='black',font_size=14)
            if i%3==0:guide_image(frame).resize((405,720)).save(folder/f'g-{start+i}.jpg',quality=93)
        im.save(folder/f'proof{start//20}.jpg',quality=92)

def guide_image(frame):
    im=frame.crop((0,0,1080,1920));im.paste(frame.crop((0,1920,1080,2400)),(0,1400));im.paste('#20313b',(0,1880,1080,1920));return im

with sync_playwright() as pw:
    chrome=os.getenv('CHROME','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    browser=pw.chromium.launch(executable_path=chrome if Path(chrome).is_file() else None,headless=True,args=['--allow-file-access-from-files'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('http://**/*',lambda route:route.abort())
    page.route('https://**/*',lambda route:route.abort())
    page.goto((root/'stage.html').as_uri());page.evaluate('data=>init(data)',timeline);page.evaluate('v=>window.clean=v',clean)
    def grab(t):
        result=base64.b64decode(page.evaluate('t=>{drawFrame(t);return c.canvas.toDataURL("image/jpeg",0.954).split(",")[1]}',t))
        if errors:raise RuntimeError('; '.join(errors))
        return result
    t0=time.monotonic()
    if '--proof' in sys.argv:sheet(grab,Path(sys.argv[sys.argv.index('--proof')+1]))
    else:export(grab)
    print('seconds',round(time.monotonic()-t0,2));browser.close()
