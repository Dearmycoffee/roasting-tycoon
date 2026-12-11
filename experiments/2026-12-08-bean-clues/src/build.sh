#!/bin/sh
# 사용: build.sh <실험 폴더>  — src/를 이어 붙여 index.html을 만든다
d="${1:-$(dirname "$0")/..}"; { cat "$d/src/head.html"; printf '<script>\n'; cat "$d/src/core.js"; printf '</script><script>\n'; cat "$d/src/scene.js"; printf '</script><script>\n'; cat "$d/src/ui.js"; printf '</script>\n</body></html>\n'; } > "$d/index.html"
