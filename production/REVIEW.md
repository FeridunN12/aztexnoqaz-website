# Website and media review

**Site revision [cb200a6](https://github.com/FeridunN12/aztexnoqaz-website/commit/cb200a69f95df69c7f741867a08f49fe1f181b3d)** · [English preview](https://feat-refinery-cinema.aztexnoqaz-website.pages.dev/?lang=en) · [42-second film](https://feat-refinery-cinema.aztexnoqaz-website.pages.dev/film/aztexnoqaz.mp4)

The brief contained no separate screenshot attachment. The live homepage and the unmodified repository at [7484d5e](https://github.com/FeridunN12/aztexnoqaz-website/commit/7484d5e3d1cdf0a730ec405bb9aba5b230326bc3) identified the refinery image on slide 03. Press the previous arrow once from the opening slide. The optional sound player is the screen icon on a phone.

## Matched website captures

Click a capture to inspect it at its original viewport size. The first column shows the original photograph. The second shows the replacement paused on an actual decoded film frame. The final column shows the reduced-motion state. All are English captures of the same website, saved as JPEGs for review.

| Viewport | Original | New film | Poster |
|---|---|---|---|
| Desktop · 1440 × 900 | [![Original desktop](review/before-1440.jpg)](review/before-1440.jpg) | [![Regulator at 4.5 seconds](review/after-1440.jpg)](review/after-1440.jpg) | [![Desktop poster](review/poster-1440.jpg)](review/poster-1440.jpg) |
| Tablet · 820 × 1180 | [![Original tablet](review/before-820.jpg)](review/before-820.jpg) | [![Valve at 16.5 seconds](review/after-820.jpg)](review/after-820.jpg) | [![Tablet poster](review/poster-820.jpg)](review/poster-820.jpg) |
| Phone · 390 × 844 | [![Original phone](review/before-390.jpg)](review/before-390.jpg) | [![MacBAT 5 at 10.5 seconds](review/after-390.jpg)](review/after-390.jpg) | [![Phone poster](review/poster-390.jpg)](review/poster-390.jpg) |

[Sound player](review/player.jpg) · [One frame per second of the promotional film](review/film.jpg) · [Loop cuts and seam](review/loop-cuts.jpg) · [Square and portrait sequences](review/social.jpg)

## Delivery sizes

| Asset | Frame | Bytes | Loading policy |
|---|---|---:|---|
| [Wide WebP](../film/dusk-wide.webp) | 1536 × 768 | 155,052 | Slide 03 only |
| [Compact WebP](../film/dusk-compact.webp) | 720 × 536 | 66,636 | Slide 03 only |
| [Wide AV1 WebM](../film/dusk-wide.webm) | 1536 × 768 | 2,209,858 | Preferred above 700 CSS px |
| [Compact AV1 WebM](../film/dusk-compact.webm) | 720 × 536 | 1,350,177 | Preferred through 700 CSS px |
| [Wide H.264 MP4](../film/dusk-wide.mp4) | 1536 × 768 | 3,375,074 | Compatibility fallback |
| [Compact H.264 MP4](../film/dusk-compact.mp4) | 720 × 536 | 1,660,556 | Compatibility fallback |
| [Promotional MP4](../film/aztexnoqaz.mp4) | 1920 × 1080 | 20,972,906 | Explicit user request only |
| [Portrait MP4](../social/vertical.mp4) | 1080 × 1920 | 17,684,305 | Archive only |
| [Square MP4](../social/square.mp4) | 1080 × 1080 | 12,779,457 | Archive only |

The normal first slide requested zero film assets. A visit to slide 03 downloaded the relevant poster and one supported loop. With AV1 that totals about 2.37 MB wide or 1.42 MB compact. A format failure or crossing the 700 px breakpoint can lead to another request. The regression budgets are 180 / 85 KiB per poster and 5 / 2.5 MiB per wide / compact loop. The scored MP4 must stay under Cloudflare's [25 MiB limit](https://developers.cloudflare.com/pages/platform/limits/). An earlier CRF 17 export weighed 32,910,303 bytes. CRF 20 from the original frames preserved the instrument labels and fit the limit.

### Encoding trials

The same 10.5-second wide test covered the plant, regulator and meter. Local 8 × 8 luma SSIM was measured on 36 frames, one every seven frames, against the camera source. This metric is specific to [the comparison script](compare.py). It does not measure product fidelity or artistic quality.

| Candidate | Bytes | Mean local SSIM |
|---|---:|---:|
| x264 fast, CRF 23 | 2,859,050 | 0.97920 |
| x264 fast, CRF 26 | 1,788,023 | 0.97289 |
| VP9, CRF 32 | 2,906,447 | 0.97595 |
| VP9, CRF 36 | 1,997,554 | 0.97169 |
| SVT-AV1 preset 8, CRF 34 | 1,493,196 | 0.97628 |

AV1 retained fine edges efficiently. The fallback uses x264 medium CRF 25. All video is BT.709, 4:2:0 and 24 fps. Each MP4 has its playback index at the beginning. On the hosted preview a range probe returned HTTP 200 with the full file. No bandwidth savings from byte ranges are assumed.

## Playback, loading and controls

- **Decode and continuity.** FFmpeg decoded all 5,184 frames across the four silent loops and three scored edits. Each loop has 540 frames over 22.5 seconds with no audio stream. Each scored film has 1,008 frames over 42 seconds and stereo AAC. No black frame was found. Adjacent images on either side of every cut and the loop seam were inspected. The wide AV1 seam changed by 1.72 levels on average over a 320-pixel-wide 8-bit image, compared with at least 21.1 at planned cuts. Compact figures were 2.67 and 25.5. The first and last shot are a single camera take.
- **Viewing.** Headless Chromium 156 played two complete consecutive wide loops, then the full film unmuted to its end. Review included time-ordered frame strips at six samples per second, cut pairs, full-size stills and the full decoded soundtrack in synchronized sections. The loop control, film labels, final logo and audio tail were checked. The final run reported 8 dropped frames in 1,085 presented or scheduled across the loop test, and 4 of 1,008 for the scored film. Replacing a backdrop blur improved performance on this software-rendered host. These measurements vary with CPU load.
- **Local setup.** The actual checkout ran under the site's content security policy, with a snapshot of the 36 public product records, corresponding public media and a signed-out session response. The run did not alter inventory, accounts, quotations, D1 or production content. The local browser reported no unexpected JavaScript or console errors. Deliberate network aborts were assessed separately.
- **Responsive layout.** 25 widths from 320 to 1920 px in each of Azerbaijani, English, Turkish, Russian and Georgian passed the 125-case layout check. The checks cover stable hero height across the transition, viewport overflow, button sizing and separation. Ten representative configurations were also captured and inspected. A separate tablet mask and framing pass resolved contact with the Georgian headline. The final check kept the original action widths to avoid a height change.
- **Interaction.** Verified both arrows, keyboard activation, pause persistence, resume, leaving the slide, scrolling out of view, returning, resizing at the breakpoint, language changes, accessible labels, the sound dialog, focus return on Escape, and mutual exclusion of the two players. Our Tools navigated to the 3D section. Product navigation and MacBAT search worked. The header and hero quotation links reached the form. Nothing was submitted.
- **Fallbacks.** Reduced motion, data saver and simulated slow 2G initially requested only the compact WebP. Explicit play worked. Simulated autoplay rejection left the poster and a usable play control. Aborting WebM retried MP4. Aborting both left the poster and hid the unusable toggle. A blocked full film produced the localized error. Closing it restored the loop.
- **Slow link.** With page assets already loaded, the phone test throttled slide activation to 200,000 bytes/s down, 75,000 bytes/s up and 165 ms latency. Two runs gave 0.25–0.61 s for poster availability and 1.49–1.69 s to advancing playback. The headline was visible before playback. The controls stayed in place. These are local emulation measurements, separate from a cold-page performance audit.
- **Repository and build.** All 26 Node checks and the 23-table schema smoke test passed. The repository has no separate frontend build. The Cloudflare Pages GitHub check succeeded on the final feature commit. The preview stylesheet and all seven production media files matched local files byte for byte. Both desktop and mobile preview pages played the correct loop and opened the unmuted 42-second player.
- **Preview limitation.** The Pages branch preview returned HTTP 500 for both `/api/health` and `/api/products`. Chromium then fetched the repository's 29-item fallback catalogue successfully. Production health returned HTTP 200 and a reachable database. The preview cannot establish live quotation or catalogue backend parity. No Functions code, database binding or deployment setting changed. Physical handsets, Safari, Firefox and a real assistive technology session were outside this test run.
