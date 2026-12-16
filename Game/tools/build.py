"""Make a portable offline file using only the Python standard library."""
from pathlib import Path
import base64, json, mimetypes
ROOT=Path(__file__).resolve().parent.parent
SRC=ROOT/'source'
def read(name):
    return (SRC/name).read_text(encoding="utf-8")
art={}
for asset in sorted((ROOT/'art').glob('*')):
    if asset.suffix in ('.jpg','.png','.svg','.webp'):
        art[asset.stem]=[mimetypes.guess_type(asset.name)[0],base64.b64encode(asset.read_bytes()).decode('ascii')]
for model in sorted((ROOT/'models').glob('*.mesh')):
    art[model.stem+'Model']=['application/octet-stream',base64.b64encode(model.read_bytes()).decode('ascii')]
for track in sorted((ROOT/'music').glob('*.m4a')):
    art[track.stem]=['audio/mp4',base64.b64encode(track.read_bytes()).decode('ascii')]
for movie in sorted((ROOT/'films').glob('*.mp4')):
    art[movie.stem]=['video/mp4',base64.b64encode(movie.read_bytes()).decode('ascii')]
opening=(ROOT/'Opening.mp4').read_bytes()
art['Opening']=['video/mp4',base64.b64encode(opening).decode('ascii')]
code='const openingHasAudio='+str(b'soun' in opening and b'mp4a' in opening).lower()+';\n'
code+='\n;\n'.join(read(name+'.js') for name in ('js/data/names','table','days','story','outings','campusData','life','score','character','render','projection','reels','club','london','interiors','undercroft','treacle','lunchSet','world','castScenes','explore','combat','film','ignition','printing','diary','riders','atlas','carriage','journey','dream','commute','almanac','crossing','bedside','campus','velvet','glass','timing','runner','radioWindow','inserts','core','boot'))
styles='\n'.join(read(s+'.css') for s in ('game','play','diary','life','campus','timing','glass','storyFrame'))
out=ROOT/'Persona-L.html'
html=read("frame.html").replace("/* STYLE */",styles).replace("/* ASSETS */","const artBytes="+json.dumps(art,separators=(',',':'))+";").replace("/* CODE */",code)
out.write_text(html,encoding='utf8')
print(f'{out.name}   {len(art)} assets   {out.stat().st_size:,} bytes')

