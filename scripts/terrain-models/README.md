# Marker models of the 3D terrain map

Renders every marker in `public/data/terrain/models/` with Blender, from 12 sides.

- `kit.py`: helpers (loading, land, materials, light, camera).
- `models.py`: one function per marker, `python models.py <size> <samples> <sides> <kind>` (needs `pip install bpy`).
- `fin.sh`: renders all of them, or the kinds you name, a few at a time.
- `pack.py`: joins the sides into one strip per marker and writes each model's foot and top into `src/terrain/models.js`.

They expect a scratch folder `/tmp/mod`: scripts in `work/`, a Python with bpy in `bv/`, Poly Haven
models in `ph/` and textures in `tex/`, and the npm packages `pengcut-models-1` to `-10` (Polyfork models) in `pc/x1` to `x10`.
Which models are used, with links, is in `public/data/terrain/models/CREDITS.md`.
