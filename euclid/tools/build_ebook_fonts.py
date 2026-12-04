"""Convert small OFL CJK subsets to quadratic outlines for searchable PDF text."""
import base64
from hashlib import sha256
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont, newTable
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables._m_a_x_p import table__m_a_x_p

SERIF = Path('/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc')
SANS = Path('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
WEST = Path('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf')
SYMBOLS = Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')


def font_assets(cache, text):
    characters=''.join(sorted(set(text)|set(chr(i) for i in range(32,127))))
    identifier=sha256(characters.encode('utf-8')).hexdigest()[:12]
    cache.mkdir(parents=True, exist_ok=True)
    assets={}
    for key,source in [('K',SERIF),('H',SANS),('G',WEST),('U',SYMBOLS)]:
        target=cache/f'{key}-{identifier}.ttf'
        if not target.exists():
            font=TTFont(source, fontNumber=1) if key in ('K','H') else TTFont(source)
            opts=subset.Options(); opts.layout_features=[]
            ss=subset.Subsetter(options=opts);ss.populate(text=characters)
            ss.subset(font)
            if 'CFF ' in font:
                # Convert the subset to TrueType outlines; ReportLab embeds
                # quadratic glyf shapes with a proper Unicode mapping.
                glyphs=font.getGlyphSet()
                order=font.getGlyphOrder()
                table=newTable('glyf');table.glyphs={}
                for name in order:
                    pen=TTGlyphPen(None)
                    glyphs[name].draw(Cu2QuPen(pen, max_err=1.0, reverse_direction=True))
                    table.glyphs[name]=pen.glyph()
                table.glyphOrder=order
                font['glyf']=table
                font['loca']=newTable('loca')
                old=font['maxp']; mp=table__m_a_x_p('maxp')
                mp.tableVersion=0x10000
                for param in ('maxPoints','maxContours','maxCompositePoints','maxCompositeContours',
                              'maxTwilightPoints','maxStorage','maxFunctionDefs','maxInstructionDefs',
                              'maxStackElements','maxSizeOfInstructions','maxComponentElements','maxComponentDepth'):
                    setattr(mp,param,0)
                mp.numGlyphs=old.numGlyphs;mp.maxZones=1;font['maxp']=mp
                for tag in ('CFF ','VORG','vhea','vmtx','GSUB','GPOS','BASE'):
                    if tag in font: del font[tag]
                font.sfntVersion='\x00\x01\x00\x00'
                font['post'].formatType=3.0
                name=font['name']
                for idn,value in [(1,'Euclid Reading '+key),(2,'Regular'),(3,'EuclidReading-'+key),(4,'Euclid Reading '+key),(6,'EuclidReading-'+key)]:
                    name.setName(value,idn,3,1,0x409)
            font.save(target)
            font.close()
        woff=target.with_suffix('.woff')
        if not woff.exists():
            w=TTFont(target);w.flavor='woff';w.save(woff);w.close()
        assets[key]=(target,base64.b64encode(woff.read_bytes()).decode('ascii'))
    return assets
