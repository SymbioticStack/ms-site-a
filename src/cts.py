from fontTools.ttLib import TTFont
for a,b in [('note','note'),('manrope-400','manrope')]:
 f=TTFont('dist/assets/'+a+'.woff');f.flavor=None;f.save('lab/'+b+'.ttf')
