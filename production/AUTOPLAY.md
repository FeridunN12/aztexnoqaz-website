# Live homepage · Autoplay and sound

[Open the English homepage](https://aztexnogaz.com/?lang=en) · [Production revision](https://github.com/FeridunN12/aztexnoqaz-website/commit/9a03da7a9711281df00cf4e322f911bf441cc421) · [Standalone commercial](https://aztexnogaz.com/film/aztexnoqaz.mp4)

The existing refinery slide now appears first. The other two retain their content and imagery. The background starts muted and loops inline. Its only control is the speaker button. The slide arrows and links remain usable. Switching slides or scrolling away stops the sound and motion. Browser restrictions, reduced motion and data saving can show a matching still instead.

| Capture from aztexnogaz.com | Muted on arrival | After sound is enabled |
|---|---|---|
| Desktop · English | [![Muted desktop](review/live-arrival-1440.jpg)](review/live-arrival-1440.jpg) | [![Desktop with sound](review/live-on-1440.jpg)](review/live-on-1440.jpg) |
| Phone · Azerbaijani | [![Muted phone](review/live-arrival-390.jpg)](review/live-arrival-390.jpg) | [![Phone with sound](review/live-on-390.jpg)](review/live-on-390.jpg) |

## Soundtrack

[hero_sound.py](hero_sound.py) edits the [original composition](SOUND.md) to 22.5 seconds and uses an equal-power crossfade within the plant passage. The [431,084-byte AAC file](../film/dusk-score.m4a) loads once on the first unmute gesture. Web Audio decodes it and plays from the current video time. This avoids seeking over HTTP on hosts that return whole files to byte-range requests. The two video formats remain silent and independently cacheable. The standalone film is never requested by the homepage.

## Verification

The Cloudflare Pages deployment for 9a03da7 succeeded. The public homepage, catalogue and health endpoint all returned HTTP 200. The database was reachable and the catalogue contained 36 public products. No forms were submitted.

Chromium on the public domain played the correct wide and compact videos without a gesture. A phone-sized tap and desktop keyboard input toggled the music. An audio analyser observed a nonzero signal with sound enabled. Mute stopped the audio source while the picture continued. The sound and picture stayed aligned across a full loop. Leaving and returning to the hero stopped and resumed playback as expected. The player loaded only one copy of the score during these checks.

Local checks covered five languages at 25 widths each, the MP4 fallback, blocked audio and video requests, reduced motion and data saving. All 26 Node checks and the schema smoke test passed. The mobile tests used emulated viewports and touch input.
