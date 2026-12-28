import json,sys,subprocess,os,textwrap
from pathlib import Path
game=sys.argv[1]; root=Path('trailer-output')/game
entries=json.loads((root/'manifest.json').read_text())
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
accent='C8E7AC' if game=='evolutia' else '63DDFB'
bg='101F18' if game=='evolutia' else '101B2C'
for c in entries:
    if c['issue'] if 'issue' in c else False: print('Partial recording:',c['id'],c['issue'])
    length=c['duration']; file=Path(c['file'])
    if length<5: continue
    dest=root/(game+'-'+c['id']+'.mp4')
    # Gameplay stays unmodified, with clean social-native header and timed footer.
    f=['scale=720:1020:force_original_aspect_ratio=decrease','pad=720:1280:(ow-iw)/2:150+(1020-ih)/2:color=0x'+bg,'setsar=1','fps=24']
    def label(value,x,y,size,color,font_path,enable=None):
        p=root/(c['id']+'-text-'+str(len(f))+'.txt'); p.write_text(value)
        s=f"drawtext=fontfile={font_path}:textfile={p}:fontsize={size}:fontcolor=0x{color}:x={x}:y={y}:line_spacing=7"
        if enable: s+=f":enable='{enable}'"
        f.append(s)
    label('OBSIDIAN ARCADE  /  '+game.upper(),36,27,20,accent,bold)
    label(c['title'],36,66,35,'FFFFFF',bold)
    f.append('drawbox=x=36:y=125:w=648:h=3:color=0x'+accent+':t=fill')
    f.append('drawbox=x=0:y=1164:w=720:h=116:color=0x'+bg+':t=fill')
    for i,caption in enumerate(c['captions']):
        t=caption['t']; end=c['captions'][i+1]['t'] if i+1<len(c['captions']) else length+1
        if end<=t: continue
        txt='\n'.join(textwrap.wrap(caption['text'],42))
        label(txt,36,1180,27,'FFFFFF',font, f'between(t,{t:.2f},{end:.2f})')
    command=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(file),'-t',str(length),'-vf',','.join(f),'-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart','-an',str(dest)]
    subprocess.run(command,check=True)
    print(dest, dest.stat().st_size)
