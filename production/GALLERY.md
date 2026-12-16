# Featured equipment

[Interactive gallery](https://aztexnogaz.com/?lang=en#scroll-sequence) · [Film](https://aztexnogaz.com/film/aztexnoqaz.mp4) · [Model references](REFERENCES.md)

The film and gallery share six equipment models. The close-ups use the same objects as the wider shots. The final composition brings three of those objects together. The gallery presents each model once and links to the product catalogue.

| Gallery model | Film mesh | Triangles | Separate interior |
|---|---|---:|---|
| ESKA ERG-H1 | 1 | 91,496 | Conceptual cutaway |
| PLUM MacBAT 5 | 3 | 71,274 | Conceptual battery and terminal layout |
| Elster EK280 | 4 | 45,380 | Conceptual cover and board layout |
| ESKA EGV | 5 | 37,426 | Exterior only, EGV 1032 shown as an example |
| BROEN Ballomax DN65 | 6 | 95,180 | Exterior only, STEP-derived geometry |
| NATEK AG4TC | 2 | 34,978 | Exterior only |

## Reproduce the web assets

Use the [film build environment](README.md) on this branch. Keep a second checkout of the site at the release revision. Run the exporter in this directory.

```sh
sh gallery.sh /path/to/website/assets/3d/gallery
```

The script generates the original faceplate textures and BROEN solids. It calls the film renderer’s own scene builder for each subject. The intermediate buffers stay in a temporary directory. The exporter rotates from Z-up to Y-up, aligns triangle winding with the source normals, groups faces by finish and welds matching vertices. All faces are retained. The position grid has a maximum rounding error below 0.004 mm relative to the digital scene. This measures compression precision only. The physical references have the limits described in [the source register](REFERENCES.md).

The web materials use the film palette and embedded PNG artwork. Three.js renders reflections, contact shadows and surface detail in real time. Lighting, lens effects and framing differ from the composited film.

The exporter also extracts the three earlier conceptual studies from the [combined GLB](../assets/3d/aztexnoqaz-six-product-studies.glb). Each has its own file and animation hooks. The viewer fetches the selected file on demand. This branch retains the original inputs and the main branch serves the updated gallery.

## Refresh and verify

- Serve the updated website checkout, including its response headers. Open the English homepage with `?lang=en&frame=0` in Chromium with WebGL enabled. Use a 744 × 640 CSS pixel model shell and 1.6 device scale for the 1,190 × 1,024 transparent stills.
- At each zero-based index, select progress `index / 6`. For the first three interiors use `(index + 0.61) / 6`. Wait for the corresponding `data-model` on the stage, then encode the canvas as WebP at quality 0.91. Render the six thumbnails at 160 × 138 with high-quality canvas smoothing and quality 0.94.
- Run `npm test` in the website checkout. Its gallery checks inspect roots, per-model file sizes, triangle and plate counts, interior hooks, translated captions and fallback images. Run the Khronos glTF validator on all nine files.
- Test keyboard, drag, touch, scroll mode, enlarged views and language switching. Verify that reduced motion loads stills without WebGL assets and that a failed model request leaves other selections interactive.
