# Medieval pixel art from 3D assets

**Start with a timber cottage, a villager and a carryable log.** Model the pieces that move, overlap or cast a recognizable shadow. Render them through a fixed orthographic camera and add a one-pixel dark contour around selected silhouettes. Use color and light to describe most of the smaller details.

This scene tests both ideas in [REFERENCES.md](REFERENCES.md). Can a flat design survive the move to 3D? Can the player still pick out a log against grass, a shoulder and a timber wall?

## What the four videos establish

I checked the frames and audio of all four recordings. In the rebuild clip, the narrator compares the old and new environments, then describes the plants, animals, water and seasons. The house and town clips explain gameplay. The waterfall clip has ambient sound without narration.

**None of the four clips shows an AI conversion workflow or identifies the rendering engine.** The AI disclosure on the two linked Shorts does not specify which production step used AI. The changing shadows and overlaps are useful visual targets. They could be produced with live 3D, pre-rendered sprites or a combination. The modeling and shader choices below are proposals for this project.

### [World rebuild](https://www.youtube.com/shorts/u68e5FwleJY)

- **0:00–0:04** — The rebuilt camp has a bare dirt patch surrounded by dense flowers and grass. The figures and logs stand out against the clearing. Leave space around objects the player can pick up.
- **0:05–0:13** — Foam marks the waterfall drop. The old forest repeats a few conifer shapes. The new forest mixes overlapping round crowns, tall narrow trees and dark gaps. In winter, snow on top of the banks leaves the dark cliff faces visible. Use a mix of silhouettes and reserve the brightest tones for foam and snow.
- **0:22–0:24** — The same bend and waterfall anchor spring, autumn and winter. Keep the terrain fixed while changing leaf coverage, ground color and snow caps.

### [Building a house](https://www.youtube.com/shorts/a6T1Pv5YFHA)

- **0:04–0:09** — The tree tips over and the character carries a horizontal log. At **0:07.5**, the head hides the middle of the log while its ends remain visible. Place the grip at the shoulder and test the overlap from each walking direction.
- **0:10–0:13.5** — A foundation becomes a row of posts and then a frame. Shadows extend across the exposed floor. Give the parts common snap points and update their shadows as each piece appears.
- **0:14–0:17.5** — The player times hammer strokes against a moving marker. Progress goes from 47% to 89% while the rafters remain exposed. The roof and walls then appear together. Keep the timing interaction separate from the visible construction stages.
- **0:19–0:25** — Reed, clay, timber and stone versions retain a similar gable profile. At night, windows and the campfire stand out against blue-green surroundings. Reuse the footprint, vary wall panels and control the lit windows separately.

**Lighting check.** The roof stays in place while its bright side switches. I measured median grayscale values on a 0–255 scale in two 20 × 20 patches of the 240 × 426 video. Their top-left corners are (73, 100) and (147, 100), measured from the top left of the frame.

| Time | Left slope | Right slope |
| --- | ---: | ---: |
| 0:00.00 | 68 | 182 |
| 0:00.53 | 129 | 62 |
| 0:02.20 | 78 | 50 |

A uniform fade on a single painted roof would preserve the brighter side. Give each slope its own surface normal or lighting mask so the contrast can reverse. Keep the ridge and eaves legible through the change.

### [A different town in every world](https://www.youtube.com/shorts/XvLAYfRg60U)

- **0:00–0:11** — The opening cycles through different world identifiers and layouts. Dirt paths and crops define the village, paving and striped stalls define the market, and a gate and perimeter wall identify the city. Start with connected paths and a gathering space, then allocate building lots with doors facing those paths.
- **0:12–0:17** — A stall canopy, a smithy chimney and a tall round tower distinguish three destinations at a distance. Give each important location a distinctive roofline or prop.
- **0:18–0:22** — The square darkens while lit windows, the entrance and pools of light along the approach remain visible. Test whether the player can still find the door when the paving loses contrast.

### [Autumn waterfall](https://www.youtube.com/shorts/3VCn9L-hv-g)

- **0:00–0:10 and 0:29–0:37** — Watch the upstream rock, the lip and the pool below. A bright rim follows the rock, vertical streaks descend over the lip, and irregular foam patches expand and break apart below. Animate those three regions separately. Keep the bank edge anchored as the water moves.
- **0:12–0:27** — Long tree shadows cross the banks. The stream remains readable through a snowy clearing and a dense orange canopy. Use a pale waterline along the shore and dark contours on nearby foliage. The continuous rush of water carries across the changes of view.

## How much outline is enough?

The dark edges on the carrier and roof are stronger than those on the surrounding grass. The waterfall even uses a light edge against dark rocks. The clips are compressed, so the one-pixel width below is a test setting.

![Three renders of an original cottage. The left has no outlines, the middle outlines every separate piece, and the right outlines four groups.](outline-study.png)

I rendered an original 3D cottage three times with the same geometry, camera, colors and lighting. Each panel is **128 × 112** source pixels enlarged **3×**. The counts below measure source pixels changed to near-black (`#251925`) in this view.

| Left · no outline | Middle · each mesh | Right · selected groups |
| --- | --- | --- |
| 0 pixels | 2,542 pixels | 443 pixels |
| The log ends blend into the path. | Every roof tile, window pane and flower competes for attention. | The logs separate from the path and the roof reads as one shape. |

**Use the right panel as the starting point.** Give the walls and trim one group ID, the roof another, the chimney a third and the log pile a fourth. Leave grass and flowers unmarked. When a player picks up a log, assign it its own ID so it stays distinct against the character.

For each visible pixel, read the group and camera distance from the original buffers. Check only its four immediate neighbors. The following rule draws on the inside of the silhouette and keeps the line at ground contact.

```text
for each pixel p with a nonzero group:
    for q in [left, right, up, down] within the image:
        if group[p] == group[q]: continue
        if isGround[q] or distance[p] < distance[q]:
            output[p] = ink
            break
```

Apply the rule before enlargement. Avoid outlining a color change alone, or the pattern on the roof will turn into a grid. For a working example of low-resolution color, depth and normal buffers, see [Three.js RenderPixelatedPass](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/postprocessing/RenderPixelatedPass.js). The group rule above is specific to this experiment.

## From a flat design to a usable model

1. **Preserve a reference.** Save the original sprite at game size. Make a separate input image with one isolated subject, a clean silhouette and no ground shadow. Mark its base and important attachment points. Sketch the hidden side if symmetry would be wrong.
2. **Choose a method by asset.** Build straight beams, logs and roof pieces from simple geometry so their ends meet precisely. Try image-to-3D on an irregular stump or rock. Keep tiny flowers as cutout cards. For a villager, check the head-to-body ratio and hand placement before rigging.
3. **Test AI on one prop.** [Meshy’s image-to-3D API](https://docs.meshy.ai/en/api/v2/image-to-3d) accepts a PNG and can return a GLB. [Microsoft TRELLIS](https://github.com/microsoft/TRELLIS#installation) also demonstrates textured GLB export, with a documented Linux and NVIDIA setup. These are candidate tools. The cottage test used simple geometry.
4. **Inspect and correct.** Rotate the result through four views. Repair invented backs, fused gaps and floating fragments. Remove painted shadows and black borders so lighting and contours apply only once. Set the pivot, scale and collision shape, then compare the render to the original at game size.
5. **Measure the benefit.** Record generation, cleanup and import time alongside a hand-built version. Expand AI use only for asset types that save time and pass the same visual checks.

## First playable camera test

Start at **320 × 180**, with an [orthographic camera](https://threejs.org/docs/pages/OrthographicCamera.html) looking down about **35°** from horizontal and facing the gable. Aim for a **24–32 pixel** villager. Use three broad light levels, one directional shadow and a warm window accent. Disable smoothing for the test. Snap camera movement in screen space to whole source pixels and enlarge with nearest-neighbor sampling at an integer scale.

- Walk from grass onto the path, lift a log and pass behind a post. The log should stay legible until the post actually hides it.
- Add the posts and rafters, then finish the shell on the final hammer stroke. Check the joints and shadows. Move the light across the ridge and confirm the brighter roof slope changes sides.
- Pan slowly at dusk, then repeat over snow. Watch for flickering roof edges, disappearing hands and dark lines around grass. Fix those at source resolution before adding more assets.
