set -eu
mkdir -p lab dist/assets
blender -t 4 -b --python-exit-code 1 -P src/atelier.py >lab/blend.log 2>&1 || { tail -30 lab/blend.log; exit 1; }
tail -5 lab/blend.log
g++ -O3 -march=native -ffast-math -fopenmp src/bake.cpp -l:libembree4.so.4 -o lab/bake
OMP_NUM_THREADS=7 lab/bake "${1:-64}"
python src/pack.py
