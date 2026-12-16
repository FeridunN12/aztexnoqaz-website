#!/bin/sh
# Run from the production directory, pointing at a separate site checkout.
set -eu
out=${1:?Supply the gallery output directory}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
python3 markings.py
g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -I"${EMBREE_INCLUDE:-/usr/include}" gallery.cpp -l:libembree4.so.4 -o "$tmp/export"
"$tmp/export" "$tmp"
python3 gallery.py "$tmp" "$out"
