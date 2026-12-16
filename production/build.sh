#!/bin/sh
set -eu
g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -fPIC -shared -I"${EMBREE_INCLUDE:-/usr/include}" camera.cpp -l:libembree4.so.4 -o cinema.so
