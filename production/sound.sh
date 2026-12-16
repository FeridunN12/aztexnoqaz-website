#!/bin/sh
set -eu
OPENBLAS_NUM_THREADS=1 python3 score.py
ffmpeg -hide_banner -loglevel error -y -i raw.wav -af 'loudnorm=I=-16:LRA=9:TP=-1.7' -ar 48000 -c:a pcm_s24le mix.wav
