import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
R=''  # aus dem Projektordner starten: python3 scripts/build-archivo-og.py src/assets/fonts/archivo-og.ttf
f=TTFont(R+'node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2')
print([ (a.axisTag,a.minValue,a.maxValue) for a in f['fvar'].axes])
i=instancer.instantiateVariableFont(f,{'wdth':84,'wght':740})
o=subset.Options(); o.layout_features=['kern','liga','mark','mkmk']; o.flavor=None; o.name_IDs=['*']
s=subset.Subsetter(o); s.populate(unicodes=list(range(0x20,0x17f))+[0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x201e,0x2026,0x20ac,0x2032,0x2033,0x2192,0x2011])
s.subset(i)
for n in i['name'].names:
    if n.nameID in (1,16): n.string='Archivo OG'
    if n.nameID in (2,17): n.string='Bold'
    if n.nameID==4: n.string='Archivo OG Bold'
    if n.nameID==6: n.string='ArchivoOG-Bold'
i['OS/2'].usWeightClass=700
g=i.getBestCmap()[0x20]; w,l=i['hmtx'][g]; i['hmtx'][g]=(int(w*1.22),l)
i.flavor=None
i.save(sys.argv[1])
