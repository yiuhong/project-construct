#!/usr/bin/env bash
# Rebuild the static JupyterLite site in lite/ from the files under content/.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -x .venv/bin/jupyter ]]; then
  python3 -m venv .venv
  .venv/bin/pip install -r requirements-lite.txt
fi

.venv/bin/jupyter lite build \
  --lite-dir . \
  --output-dir lite \
  --contents content \
  --apps lab \
  --no-sourcemaps \
  --force

# Keep the Project Construct tab icon after a JupyterLite rebuild.
cp favicon.ico lite/favicon.ico
cp favicon.ico lite/lab/favicon.ico
cp favicon.ico lite/static/favicons/favicon.ico
python3 - << 'PY'
from pathlib import Path

lab = Path("lite/lab/index.html")
html = lab.read_text()
needle = '    <link rel="manifest" href="../manifest.webmanifest">\n'
insert = (
    '    <link rel="icon" href="../../favicon.svg" type="image/svg+xml">\n'
    '    <link rel="icon" href="favicon.ico" sizes="32x32">\n'
    '    <link rel="apple-touch-icon" href="../../apple-touch-icon.png">\n'
    '    <link rel="manifest" href="../../site.webmanifest">\n'
)
if needle in html:
    lab.write_text(html.replace(needle, insert, 1))
elif 'href="../../favicon.svg"' not in html:
    raise SystemExit("lite/lab/index.html is missing the JupyterLite manifest link")

Path("lite/manifest.webmanifest").write_text(
    """{
  "short_name": "Project Construct",
  "name": "Project Construct",
  "description": "Project Construct lesson notebooks",
  "icons": [
    {
      "src": "../assets/icon-192.png",
      "type": "image/png",
      "sizes": "192x192"
    }, {
      "src": "../assets/icon-512.png",
      "type": "image/png",
      "sizes": "512x512"
    }, {
      "src": "../assets/icon-192-maskable.png",
      "type": "image/png",
      "sizes": "192x192",
      "purpose": "maskable"
    }, {
      "src": "../assets/icon-512-maskable.png",
      "type": "image/png",
      "sizes": "512x512",
      "purpose": "maskable"
    }
  ],
  "start_url": "../",
  "background_color": "#fff",
  "display": "standalone",
  "scope": "../"
}
"""
)
PY
