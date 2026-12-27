set -eu
blender -b -t 6 -P src/detail.py -- detail >renders/detail.log 2>&1
ffmpeg -v error -y -framerate 20 -i renders/detail%03d.png -vf 'format=yuv420p,median=radius=2,bilateral=sigmaS=4:sigmaR=0.15:planes=7,gblur=sigma=.52' -c:v libx264 -threads 5 -preset medium -crf 20 -g 4 -movflags faststart -an dist/assets/detail.mp4
ffprobe -v error -show_entries stream=codec_name,avg_frame_rate,duration,nb_frames -of json dist/assets/detail.mp4 >qa/detail.json
