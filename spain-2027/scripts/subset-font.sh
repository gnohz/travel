#!/bin/sh
# Rebuild the heading font after adding new characters. Needs fonttools + brotli and Noto Serif CJK (SIL OFL 1.1).
set -e
cd "$(dirname "$0")/.."
FONT="${FONT:-/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc}"
PYTHON="${PYTHON:-python3}"
mkdir -p tmp
cat src/data/travel.json src/data/visa.json src/App.tsx > tmp/chars.txt
"$PYTHON" -m fontTools.subset "$FONT" --font-number="${FONT_NUMBER:-2}" --text-file=tmp/chars.txt --unicodes="U+20-7E,U+A0-FF,U+2013,U+2014" --flavor=woff2 --layout-features='kern' --output-file=src/fonts/trip-serif.woff2
"$PYTHON" -c "from fontTools.ttLib import TTFont; f=TTFont('src/fonts/trip-serif.woff2'); print(f['name'].getDebugName(4)); open('src/fonts/trip-serif.chars.txt','w').write(''.join(chr(c) for c in sorted(f.getBestCmap())))"
