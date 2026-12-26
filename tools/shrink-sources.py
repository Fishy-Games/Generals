# Saves the source picture of each generated prop as a WebP, about a tenth of the size, and keeps its AI-origin record inside.
# The game never loads these pictures. They are kept as proof of where a prop came from.
# Run: python3 tools/shrink-sources.py   (needs Pillow. Only touches folders that still have a source.png)
import glob, io, json, os, struct
from PIL import Image

for f in sorted(glob.glob('assets/props/*/source.png')):
    d, i, mark = open(f, 'rb').read(), 8, None
    while i < len(d):
        n, kind = struct.unpack('>I4s', d[i:i + 8])
        if kind == b'caBX':
            mark = d[i + 8:i + 8 + n]  # the C2PA record: who made it, and that it was made by AI
        i += 12 + n
    assert mark, f + ' has no AI-origin record, leave it as it is'
    out = io.BytesIO()
    im = Image.open(f).convert('RGB')
    xmp = ('<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description '
           'xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType='
           '"http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta>')
    im.save(out, 'WEBP', quality=90, method=6, xmp=xmp.encode())
    b = out.getvalue()
    b += b'C2PA' + struct.pack('<I', len(mark)) + mark + b'\0' * (len(mark) % 2)
    b = b[:4] + struct.pack('<I', len(b) - 8) + b[8:]
    to = f[:-3] + 'webp'
    open(to, 'wb').write(b)
    again = Image.open(to)
    again.load()
    assert again.size == im.size and mark in open(to, 'rb').read()
    j = os.path.dirname(f) + '/prop.json'
    s = open(j).read().replace('"from": "source.png"', '"from": "source.webp"').replace('inside source.png', 'inside source.webp')
    a = '"picture": {\n'
    assert s.count(a) == 1
    s = s.replace(a, a + '    "saved": "As WebP on 2026-12-26 to save space. The AI-origin record was copied over whole. Its signature belongs to the PNG, which is in the history of the repo",\n')
    json.loads(s)
    open(j, 'w').write(s)
    os.remove(f)
    print(f'{to}: {len(d) / 1e6:.1f} MB to {len(b) / 1e6:.2f} MB')
