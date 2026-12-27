# Reuse product geometry and light from the orbit source, no alternate material model
from pathlib import Path
src=Path('src/orbit.py').read_text()
a=src.index("if arg[0]=='products':")
q=src.index("  pose((.89")
run=src[:a]+"""if True:
 sc.render.film_transparent=False
 box((0,0,-.06),(30,30,.12),paper)
 for i in [1]:
"""+src[src.index('  a=al if not i'):q]+"""
  for f in range(60):
   t=f/59;angle=-.8+1.6*t;d=1.84
   pose((d*m.sin(angle),-d*m.cos(angle),.64+.44*t),(0,0,.373));cam.data.lens=65
   render('detail%03d'%f,640,640,6)
"""
exec(compile(run,'camera-detail','exec'))
