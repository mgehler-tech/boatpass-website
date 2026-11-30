import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
src, out = sys.argv[1], sys.argv[2]
f = TTFont(src); print([(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in f['fvar'].axes], len(f.getGlyphOrder()))
f = instancer.instantiateVariableFont(f, {'wdth': 84, 'wght': instancer.AxisRange(600, 800)})
o = subset.Options(); o.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'lnum']; o.flavor = 'woff2'; o.hinting = False; o.desubroutinize = True
s = subset.Subsetter(o); s.populate(unicodes=list(range(0x20, 0x17F)) + [0x2BC, 0x2C6, 0x2DA, 0x2DC, 0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E, 0x2022, 0x2026, 0x202F, 0x2039, 0x203A, 0x20AC, 0x2122, 0x2212, 0xAD, 0x2032, 0x2033, 0xB0])
s.subset(f); f.flavor = 'woff2'; f.save(out); print(len(f.getGlyphOrder()))
h = TTFont(out); print(h['hhea'].ascent, h['hhea'].descent, h['hhea'].lineGap, h['head'].unitsPerEm, h['OS/2'].xAvgCharWidth)
