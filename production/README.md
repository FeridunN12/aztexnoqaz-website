# AzTexnoQaz  ·  Industrial film

[Website preview](https://feat-refinery-cinema.aztexnoqaz-website.pages.dev/?lang=en)  ·  [Watch the 42-second film](https://feat-refinery-cinema.aztexnoqaz-website.pages.dev/film/aztexnoqaz.mp4)  ·  [Before and after](REVIEW.md)  ·  [Product evidence](REFERENCES.md)  ·  [Music and usage](SOUND.md)  ·  [Art direction](DIRECTION.md)

![Desktop with the ERG-H1 on the refinery slide](review/after-1440.jpg)

From the first slide, press the left arrow once. Slide 03 keeps its original heading and quotation links. Pause the background with the round control. **Watch film** opens the scored edit with native playback controls. On phones the same action uses a small screen icon. Escape or the close button returns to the slide.

| Use | File | Duration |
|---|---|---|
| Corporate presentations and exhibitions | [Full HD, 16∶9](../film/aztexnoqaz.mp4) | 42 s with original music |
| Portrait social | [1080 × 1920, 9∶16](../social/vertical.mp4) | 42 s with original music |
| Square social | [1080 × 1080, 1∶1](../social/square.mp4) | 42 s with original music |
| Wide homepage | [AV1](../film/dusk-wide.webm) · [MP4](../film/dusk-wide.mp4) · [Still](../film/dusk-wide.webp) | 22.5 s silent |
| Compact homepage | [AV1](../film/dusk-compact.webm) · [MP4](../film/dusk-compact.mp4) · [Still](../film/dusk-compact.webp) | 22.5 s silent |

This is the studio archive on `studio/refinery-production`. The website change is on [feat/refinery-cinema](https://github.com/FeridunN12/aztexnoqaz-website/tree/feat/refinery-cinema) in the same repository. Only the website branch is intended for integration. It contains the web players, seven media files, language updates, version references and tests. The social exports, production source and review captures stay here.

**Before commercial publication** review the [six equipment entries and rights boundaries](REFERENCES.md). Five exterior studies were constructed from drawings and photographs. The BROEN geometry comes from the existing CAD-derived gallery asset. The EGV 1032 and the specific Ballomax finish and service require supplier confirmation. The plant is fictional. The hosted development preview uses fallback product data because its API returned errors during testing. The production branch remains unchanged.

## Rebuilding the project

Run on a separate checkout of the archive branch. Rendering writes new files to the checkout's `film` and `social` directories. The website itself needs none of these rendering tools.

The production run used Linux x86-64, a four-core CPU allowance, GCC with OpenMP, Embree 4.3.3, Python 3.12 and FFmpeg 7.1.5 with libx264, libsvtav1, libvpx, AAC, loudnorm and ebur128. Install the Embree 4 development headers and the matching `libembree4.so.4` runtime. Set `EMBREE_INCLUDE` to the directory containing `embree4` if the headers are outside the system include path. The label generator looks for Liberation Sans regular and bold under `/usr/share/fonts/truetype/liberation`. Titles use the repository's [Manrope](../assets/fonts/manrope-LICENSE.txt). Python packages used were NumPy 2.3.5, OpenCV 5.1.0, SciPy 1.17.0, Pillow 13.0.0, fontTools 4.61.1 and Brotli 1.2.1. Use a recent headless OpenCV build with JPEG sampling controls. The optional website checks use Playwright and Chromium.

From the repository root, run the following in a fresh working copy.

```sh
cd production
mkdir -p ../qa rushes
export OMP_NUM_THREADS=4
sh build.sh
python3 markings.py
python3 opening.py
python3 cameras.py render union reg socket meter plumkey mac ek egv ball flange group
sh sound.sh
python3 edit.py poster hero full
python3 social.py square vertical
```

[mesh.h](mesh.h), [products.h](products.h) and [plant.h](plant.h) build the geometry. [markings.py](markings.py) also extracts only the existing BROEN solids. [camera.cpp](camera.cpp) traces rays with Embree. [lens.py](lens.py) handles depth, optical effects and grading. [opening.py](opening.py) and [cameras.py](cameras.py) define each shot. [titles.py](titles.py), [edit.py](edit.py) and [social.py](social.py) conform the edits. [score.py](score.py) and [sound.sh](sound.sh) produce the soundtrack. All rendered source frames are disposable, high-quality 4∶4∶4 JPEGs. Uncompressed plates, local libraries and temporary sound mixes are omitted from Git.

### Inspection and verification

```sh
# Quick camera and lighting reviews after compiling and creating the labels
python3 samples.py
python3 cameras.py inspect reg meter mac ek egv ball group

# Candidate encodes and deliverable checks after rendering
python3 edit.py trials
python3 compare.py
python3 social.py check
python3 frames.py ../film/dusk-*.mp4 ../film/dusk-*.webm ../film/aztexnoqaz.mp4 ../social/*.mp4
```

Use `sha256sum -c SHA256SUMS` in this directory to verify the **downloaded** media. Rebuilding can change bytes across CPUs, compilers and codecs. The archived renderer was rebuilt and frame 36 was re-rendered from the opening, six products and group. Seven images matched exactly. The ERG-H1 differed by an average of 0.000023 per 8-bit channel. The regenerated audio mix matched byte for byte.

From the root run `npm test`. For browser checks, serve the repository with its usual Pages Functions or an isolated test server. Set `BASE_URL` to its root, with the default at `http://127.0.0.1:8765/`. Set `BROWSER` to a Chromium executable if needed. Inside this directory run `python3 matrix.py`, then `python3 check.py capture browse slow playback` and separately `python3 check.py failure`. Use a working test catalogue for these checks. The final group intentionally aborts requests. See [the report](REVIEW.md) for the actual environment, limitations and observed outcomes.
