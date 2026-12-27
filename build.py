from pathlib import Path
import json,re,gzip
def get(path):return Path(path).read_text()
base=Path('dist');base.mkdir(exist_ok=True)
html=get('src/shell.html').replace('<!-- MORE -->',get('src/scenes.html')).replace('<!-- STATIC -->',get('src/fallback.html'))
code='\n'.join(get('src/'+j+'.js') for j in ('contact','portal','view','motion','exhibits','pages','chapters','story'))
for label,name in [('VERTEX','vert'),('FRAGMENT','frag')]:code=code.replace("/* "+label+" */''",json.dumps(get('src/studio.'+name)))
css='\n'.join(get('src/'+x+'.css') for x in ('base','portal','exhibits','pages','chapters','editorial'))
html=html.replace('<!-- STYLES -->','<style>'+css+'</style>').replace('<!-- SCRIPTS -->','<script>'+code+'</script>')
(base/'index.html').write_text(html)
Path('lab/combined.js').write_text(code)
print(len(html.encode()),len(gzip.compress(html.encode())))
