#!/bin/bash
cd "$(dirname "$0")/.."
python3 - "$1" <<'PY'
import sys, glob, re, subprocess
d = 'stills/' + sys.argv[1]
fs = sorted(glob.glob(d + '/still-*.png'), key=lambda f: float(re.search(r'still-([\d_]+)s', f).group(1).replace('_', '.')))
n = len(fs); L = {2: '0_0|w0_0', 3: '0_0|w0_0|0_h0', 4: '0_0|w0_0|0_h0|w0_h0'}[n]
args = sum([['-i', f] for f in fs], [])
fc = ''.join(f'[{i}:v]scale=960:540,drawbox=0:0:960:540:gray@0.6:2[v{i}];' for i in range(n)) + ''.join(f'[v{i}]' for i in range(n)) + f'xstack=inputs={n}:layout={L}:fill=white'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *args, '-filter_complex', fc, d + '/montage.png'], check=True)
print(d + '/montage.png')
PY
