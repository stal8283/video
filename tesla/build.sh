#!/usr/bin/env bash
set -e; cd "$(dirname "$0")"
python3 render.py && python3 audio.py
ffmpeg -loglevel error -y -i video_only.mp4 -i vo.mp3 -i sfx.wav -filter_complex "[1:a]highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=3,highshelf=f=7000:g=5,acompressor=threshold=-20dB:ratio=4:attack=3:release=60,volume=1.6,aformat=channel_layouts=stereo,asplit=2[v][vk];[2:a]bass=g=4:f=75,volume=0.55[sb];[sb][vk]sidechaincompress=threshold=0.05:ratio=3:attack=10:release=250[sd];[sd][v]amix=inputs=2:normalize=0,acompressor=threshold=-16dB:ratio=6:attack=2:release=50:makeup=4,alimiter=limit=0.89:level=false,loudnorm=I=-8:TP=-1:LRA=4[a]" -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 22 -c:a aac -b:a 192k -movflags +faststart -shortest tesla_10_weird_things.mp4
