#!/bin/sh
# Makes the website copies (720p, about 1 MB) and their covers.
for f in "$@"; do
  o=public/video/$(basename "$f" .mp4)
  ffmpeg -v error -y -i "$f" -vf scale=1280:720 -c:v libx264 -preset slow -crf 29 -g 150 -c:a aac -b:a 72k -ac 1 -movflags +faststart "$o.mp4"
  ffmpeg -v error -y -ss 1 -i "$f" -frames:v 1 -vf scale=960:-1 -q:v 5 "$o.jpg"
done
