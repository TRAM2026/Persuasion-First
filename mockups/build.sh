#!/usr/bin/env bash
# Rebuild the two sample-audit images used on the homepage and /audit page.
# Outputs (overwrites):
#   ../img/sample-website-page.jpg  (1632x2112, mobile single page = the center page)
#   ../img/audit-preview.jpg        (2400x1800, the three fanned pages)
#
# Requires: Node with Playwright (preinstalled in this environment) and ImageMagick.
# Run from this directory:  cd mockups && bash build.sh
set -euo pipefail
cd "$(dirname "$0")"

if command -v magick >/dev/null 2>&1; then IM=magick; else IM=convert; fi
TMP="$(mktemp -d)"

# 1. Render each page at exact pixel size.
node render.cjs page_center.html 1632 2112 "$TMP/center.png"
node render.cjs page_left.html   1632 2112 "$TMP/left.png"
node render.cjs page_right.html  1632 2112 "$TMP/right.png"

# 2. Mobile image = the center page as-is.
"$IM" "$TMP/center.png" -quality 90 ../img/sample-website-page.jpg

# 3. Fan: scale + white border + drop shadow + rotate, then composite on a cream canvas.
mk(){ "$IM" "$1" -resize "$2%" -bordercolor white -border 3 \
  \( +clone -background black -shadow 60x18+0+16 \) +swap -background none -layers merge +repage \
  -rotate "$3" +repage "$4"; }
mk "$TMP/left.png"   64 -7 "$TMP/L.png"
mk "$TMP/right.png"  64  7 "$TMP/R.png"
mk "$TMP/center.png" 70  0 "$TMP/C.png"
"$IM" -size 2400x1800 xc:'#F1E9DB' \
  "$TMP/L.png" -geometry +70+250   -composite \
  "$TMP/R.png" -geometry +1240+210 -composite \
  "$TMP/C.png" -geometry +620+150  -composite \
  -quality 90 ../img/audit-preview.jpg

rm -rf "$TMP"
echo "Rebuilt ../img/sample-website-page.jpg and ../img/audit-preview.jpg"
