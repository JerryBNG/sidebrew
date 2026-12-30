from pathlib import Path
import json,base64,re,mimetypes
import os
os.chdir(Path(__file__).resolve().parent/'public')
def embed(path):
 return 'data:'+mimetypes.guess_type(path)[0]+';base64,'+base64.b64encode(Path(path).read_bytes()).decode()
data=Path('index.html').read_text()
css=Path('style.css').read_text()
css=re.sub(r'url\(([^)]+)\)',lambda m:'url('+embed(m[1])+')',css)
data=data.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
data=re.sub(r'src="(images/[^"]+)"',lambda m:'src="'+embed(m[1])+'"',data)
for src in ['app.js','content.js']:
 js=Path(src).read_text()
 if src=='app.js':
  d={f.stem:embed(str(f)) for f in Path('images').glob('*.jpg')}
  js='const coverArt=document.querySelector("#picture img").src;const photos='+json.dumps(d)+';\n'+js.replace("position?'images/'+img+'.jpg':'images/bird.webp'","position?photos[img]:coverArt")
 data=data.replace('<script src="'+src+'"></script>','<script>'+js+'</script>')
licenses='\n'.join(i.read_text() for i in [*Path('fonts').glob('*txt'),*Path('images').glob('*txt')])
data=data.replace('</body>','<script type="text/plain" id="licenses">'+licenses+'</script></body>')
Path('../sidebrew-stall.html').write_text(data)