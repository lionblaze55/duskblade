#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# Builds the files for a release into build/release, and its notes from CHANGELOG.md into build/notes.md.
set -e
cd "$(dirname "$0")/.."
V=$(node -p "require('./brand.json').version")
N=$(node -p "require('./brand.json').name.replace(/[^A-Za-z0-9]+/g,'-')")-v$V
npm run -s apk
rm -rf build/release; mkdir -p build/release
cp build/game.apk "build/release/$N.apk"
cp build/index.html "build/release/$N.html"
(cd build/release && sha256sum "$N.apk" "$N.html" > SHA256SUMS.txt)
awk -v v="## $V" '$0==v{on=1;next} /^## /{on=0} on' CHANGELOG.md > build/notes.md
test -s build/notes.md || { echo "CHANGELOG.md has no section for $V"; exit 1; }
