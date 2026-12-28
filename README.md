# Mosswood · Asset Lab and Scene Lab

Open **[Scene Lab](https://vansonleung.github.io/medieval_cute_3D_pixelized/scene.html)** or **[Asset Lab](https://vansonleung.github.io/medieval_cute_3D_pixelized/)** in a WebGL 2 browser.

For offline use, open [Asset Lab](codes/index.html) to inspect individual models or [Scene Lab](codes/scene.html) to build and explore a map. Keep the `codes` folder together. Both tools run without a server or install.

## Scene Lab v0.2

![Scene Lab showing a medieval village with two cottages, a market square and forest paths](docs/scene-lab.png)

Use the map menu to try **Medieval village**, **Forest campsite**, **Autumn waterfall**, **Winter settlement**, **Construction site** or **Empty meadow**. In the construction scene, switch between foundation, uprights, rafters and a finished cottage to inspect the changing silhouette and shadows.

| Goal | Controls |
| --- | --- |
| Arrange objects | Drag a library card onto the map, or select a card and tap the ground. Drag a placed object to move it. Select it to rotate, scale, duplicate or delete it. Snapping uses half-unit increments. |
| Draw paths and water | Choose Grass, Dirt, Stone or River, set the radius and drag. One stroke counts as one undo step. Use Grass to cover a path or remove water. |
| Move the camera | Drag empty ground or use the hand tool over objects. Scroll or use − and + to zoom. Use Rotation and Elevation to orbit. Press **0** to reset the camera. |
| Test visibility | Switch season and light, rotate the sun, change pixel size or toggle outlines and shadows. Try walking behind the stalls at night. |
| Play | The flag tool sets the start on clear ground. Click **Play** and use WASD, arrow keys or the on-screen pad. Press **Esc** or **Stop** to return to editing. Water and large props use simple collision checks. |
| Edit quickly | **V** selects, **H** pans, **B** paints and **Esc** cancels a tool. Use Ctrl/Cmd + Z to undo and add Shift to redo. The history holds up to 40 edits and clears when switching presets. |

Each 32 × 32 map holds up to 220 objects. Scene edits are kept in a separate browser draft per preset when local storage is available. **Save** downloads JSON with object transforms, terrain, environment, construction stage, player start and camera settings. **Load** replaces the corresponding preset's draft. Undo reverses the import. **Reset** restores the original preset. Save a copy before moving between browsers or machines.

The editor uses a flat terrain grid and references models by ID. A scene file requires the matching lab assets. The playable character uses a simple walking motion for testing scale and occlusion.

## Asset Lab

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

The build regenerates both browser bundles, GLBs, thumbnails, sprites, catalog and Asset Lab screenshot. For JavaScript-only changes, `npm run ui` rebuilds both bundles. The tests validate and reload the GLBs, check sprite bounds, render every model and exercise both editors, scene files and play controls.

GitHub Pages serves the root of the `gh-pages` branch. To publish a new version, copy `index.html`, `scene.html`, `assets/`, `src/style.css` and `src/scene.css` from `codes/` into the same relative paths at the root of that branch, keep `.nojekyll`, and push the branch. Changes to `main` alone leave the live site unchanged.
