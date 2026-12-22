# Converts app/font/*/*.otf to subsetted WOFF2 (Latin, Latin-1, Latin Extended-A, punctuation, currency incl. the naira
# sign, arrows). Needs fonttools + brotli:  python3 -m venv v && v/bin/pip install fonttools brotli
#   v/bin/python design/art/fonts-to-woff2.py
import glob, os
from fontTools import subset
from fontTools.ttLib import TTFont
RANGES = "U+0020-007E,U+00A0-00FF,U+0100-017F,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2070-209F,U+20A0-20CF,U+2122,U+2190-21FF,U+2713,U+2212,U+2215,U+FEFF,U+FFFD"
tot_a = tot_b = 0
for src in sorted(glob.glob("app/font/*/*.otf")):
    out = src[:-4] + ".woff2"
    opts = subset.Options()
    opts.flavor = "woff2"; opts.layout_features = ["*"]; opts.name_IDs = [1, 2, 3, 4, 6]; opts.notdef_outline = True; opts.glyph_names = False
    f = TTFont(src)
    s = subset.Subsetter(opts)
    s.populate(unicodes=subset.parse_unicodes(RANGES))
    s.subset(f)
    f.flavor = "woff2"; f.save(out)
    a, b = os.path.getsize(src), os.path.getsize(out)
    tot_a += a; tot_b += b
    print(f"{os.path.basename(src):36} {a//1024:3}KB -> {b//1024:3}KB")
print(f"total {tot_a//1024}KB -> {tot_b//1024}KB")
