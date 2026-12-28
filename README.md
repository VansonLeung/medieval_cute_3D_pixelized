# Mosswood Asset Lab

**[Open the live asset lab](https://vansonleung.github.io/medieval_cute_3D_pixelized/)** in a WebGL 2 browser.

For offline use, download the repository and open [codes/index.html](codes/index.html). No server or install is needed to preview or export assets.

![Mosswood Asset Lab showing the cottage garden](docs/asset-lab.png)

## Try the study in the lab

1. Open **Cottage garden**. Press **P** to switch between pixel art and full-resolution 3D. Press **O** to see where the one-pixel outline separates the roof, chimney and cat. Grass and some terrain deliberately have no outline.
2. Select **Timber house**. Set camera rotation to 0° and move the sun from −60° to +60°. Check that the brighter roof slope switches sides. Choose **Night** to inspect the windows.
3. Turn on **Fixed scale** at 100% zoom. Compare **Village boy**, **Old man**, **Woodcutter**, **Cut log** and **Timber house** at 16 source pixels per world unit. Changing pixel size changes the display magnification in this mode. Reset the camera with **0** if a zoomed view crops the model.
4. Inspect **Waterfall**, **River** and **Campfire** for moving highlights and flames. Drag to orbit, scroll to zoom, or press **R** for the turntable. Use **F** to star an asset and the star beside the category filter to review favorites. Favorites use local browser storage when available.

See [the reference study](docs/STUDY.md) for the original visual targets and outline experiment.

## Asset files

The 33 original models use procedurally built geometry. The collection includes a cottage garden scene, two houses, two shops, five people, two cats, a stag and doe, three trees, rocks, grass, flowers, logs, a woodpile, a stump with an axe, a barrel, a crate, a fence, two fire setups, two roads and three water assets. See [the catalog](codes/assets/catalog.json) for IDs, bounds and triangle counts.

| Files | How to use them |
| --- | --- |
| [3D models](codes/assets/models/) | Each GLB has one static mesh with vertex colors, Y up and the front toward +Z. Use a material that reads vertex colors. The camera, outline shader, moving effects and lighting belong to the lab. The meshes have no rig, collision shapes or animation clips. |
| [Directional sprites](codes/assets/sprites/) | Each transparent 1536 × 192 PNG contains eight 192 × 192 frames. Slice left to right at camera rotations 0°, 45°, 90°, 135°, 180°, 225°, 270° and 315°. The world origin projects to **(96, 112)** in each frame, measured from the top left. Use nearest-neighbor sampling. All sheets use 16 pixels per unit, 29° elevation and daylight. |
| [Thumbnails](codes/assets/thumbs/) | Individual 80 × 80 PNGs are framed separately for the library. |

The **Export** menu saves the GLB, a transparent PNG of the current camera view at its internal resolution, or an eight-view strip starting at the current rotation. The PNGs capture a single instant of moving effects. The floor shadow and grid are omitted. In automatic framing, strips fit the model at a consistent size across all angles. Fixed-scale strips use the shared pivot and respect zoom, so large zoom values can crop frames.

## Change or rebuild the lab

Edit [the catalog](codes/src/catalog.js) and the generators in [codes/src](codes/src/). The renderer uses an orthographic camera, a directional shadow map, stepped lighting and a group ID per vertex. The outline pass compares neighboring IDs and depths before enlarging the image.

From the project root, run the following with Node.js, npm and Chrome or Chromium available. Set `CHROME_PATH` if the executable is in a custom location.

```sh
cd codes
npm ci
npm run build
npm test
```

The build regenerates the browser bundle, GLBs, thumbnails, sprites, catalog and preview screenshot. For JavaScript-only interface changes, `npm run ui` rebuilds the bundle. The tests validate and reload the GLBs, check sprite bounds, render every model and exercise browser interactions and downloads.

GitHub Pages serves the root of the `gh-pages` branch. To publish a new version, copy `index.html`, `assets/` and `src/style.css` from `codes/` into the same relative paths at the root of that branch, keep `.nojekyll`, and push the branch. Changes to `main` alone leave the live site unchanged.
