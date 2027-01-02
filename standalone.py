from pathlib import Path
import base64,re,mimetypes
import os,sys
# python standalone.py 는 첫 화면을, python standalone.py classic 은 이전 첫 화면을 파일 하나로 묶는다.
name=sys.argv[1] if len(sys.argv)>1 else 'index'
os.chdir(Path(__file__).resolve().parent/'public')
def embed(path):
 return 'data:'+mimetypes.guess_type(path)[0]+';base64,'+base64.b64encode(Path(path).read_bytes()).decode()
data=Path(name+'.html').read_text(encoding='utf8')
css=Path('style.css').read_text(encoding='utf8')+Path('type.css').read_text(encoding='utf8')+Path('story.css').read_text(encoding='utf8')+(Path('banner.css').read_text(encoding='utf8') if name=='index' else '')
css+=Path('coffee.css').read_text(encoding='utf8')
css=re.sub(r'url\(([^)]+)\)',lambda m:'url('+embed(m[1])+')',css)
data=data.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
data=data.replace('<link rel="stylesheet" href="type.css">','').replace('<link rel="stylesheet" href="story.css">','').replace('<link rel="stylesheet" href="banner.css">','')
data=data.replace('<link rel="stylesheet" href="coffee.css">','')
data=re.sub(r'src="(images/[^"]+)"',lambda m:'src="'+embed(m[1])+'"',data)
photos={p.stem:embed(p) for p in sorted(Path('images').glob('photo-*.webp'))}
data=data.replace('<script src="content.js">','<script>window.embedded='+repr(photos)+'</script>\n<script src="content.js">')
for src in ['app.js','content.js','story.js','press.js','banner.js']:
 js=Path(src).read_text(encoding='utf8')
 data=data.replace('<script src="'+src+'"></script>','<script>'+js+'</script>')
licenses='\n'.join(i.read_text(encoding='utf8') for i in [*Path('fonts').glob('*txt'),*Path('images').glob('*txt')])
data=data.replace('</body>','<script type="text/plain" id="licenses">'+licenses+'</script></body>')
Path('../sidebrew-'+('stall' if name=='index' else name)+'.html').write_text(data,encoding='utf8')
