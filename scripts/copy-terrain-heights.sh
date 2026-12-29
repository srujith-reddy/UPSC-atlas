#!/bin/sh
# Copies the coarsest heights (zoom 4 and 5 around India, 34 files) from Terrain Tiles into the site, so that the 3D map
# has land at once, whatever the heights server does. Run from the repository's folder.
out=public/data/terrain/dem; mkdir -p $out
get() { for x in $(seq $2 $3); do for y in $(seq $4 $5); do curl -sf -o $out/$1_${x}_$y.png https://s3.us-east-1.amazonaws.com/elevation-tiles-prod/terrarium/$1/$x/$y.png; done; done; }
get 5 21 25 11 15
get 4 10 12 5 7
