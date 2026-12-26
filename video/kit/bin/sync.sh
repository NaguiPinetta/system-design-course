#!/bin/zsh
# Copy the kit's shared files into a video project (the renderer only loads files inside the project).
# Files owned by the kit are overwritten; the project's own narration.js, shots and video.json are never touched.
set -e
P=${1:A}; KIT=${0:A:h:h}
mkdir -p $P/lib
for f in mg.js wb.js wb.css base.css draw.js; do cp $KIT/lib/$f $P/lib/$f; done
cp $KIT/gitignore $P/.gitignore
