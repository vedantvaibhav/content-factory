#!/bin/zsh
# Web tiers of the hero loop: 2-pass x264, faststart. usage: scripts/encode_hero.sh <master.mp4> <out-prefix>
set -e
in=$1; pre=$2; log=$(mktemp -d)/pass
enc() { # w h kbps out
  local opts=(-c:v libx264 -preset slow -tune film -b:v $3k -maxrate $(( $3 * 3 / 2 ))k -bufsize $(( $3 * 2 ))k -x264-params aq-mode=3 -pix_fmt yuv420p -an)
  ffmpeg -v error -y -i $in -vf scale=${1}:${2}:flags=lanczos $opts -pass 1 -passlogfile $log -f mp4 /dev/null
  ffmpeg -v error -y -i $in -vf scale=${1}:${2}:flags=lanczos $opts -pass 2 -passlogfile $log -movflags +faststart -tag:v avc1 $4
}
enc 2560 1440 5500 $pre-1440.mp4
enc 1920 1080 3600 $pre-1080.mp4
enc 1280 720 1250 $pre-720.mp4
ffmpeg -v error -y -ss 1.5 -i $in -frames:v 1 -vf scale=1920:1080 -q:v 3 $pre-poster.jpg
ls -la $pre-*
