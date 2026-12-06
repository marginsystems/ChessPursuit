#!/bin/sh
set -e
rm -rf owa
mkdir owa
cp bin-release/index.html bin-release/game.js owa/
cp LICENSE owa/
