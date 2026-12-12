#!/bin/sh
set -e
rm -rf owa
mkdir -p owa/fonts
cp src/index.html src/style.css src/requestAnimationFame.js src/jsfxr.js src/game-audio.js src/owa-ui.js src/game.js owa/
cp src/fonts/*.woff2 owa/fonts/
cp LICENSE owa/
