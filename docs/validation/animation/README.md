# C4X-ANIM spike, 12 December 2026

Base a3b6c62, apple silicon M3 Max, macOS 27.3. **Initial no-go for December
preview, go for export-only implementation** under [ADR-001](../../adr/001-animated-relationship-flows.md).

1. Clean extension development profiles, default Markdown security. A temporary
   MarkdownIt fence renderer supplied a 400×100 inline SVG, path M10 30 H390,
   circle radius 9, animateMotion 5s indefinite and mpath href. VS Code 1.147.0
   [capture](vscode.png), webview CDP samples at 19.017 and 19.267 s gave
   x 358.27 and 377.27. Antigravity IDE 1.107.0 webview DOM at 30.166 and
   30.925 s gave x 60.57 and 116.98. Its window capture was blank behind
   onboarding, so visible playback is unverified. Cursor was absent. Windows
   and Linux untested. This tests the host mechanism, not an installed release.
2. Insert one character every 850 ms using WorkspaceEdit, sample every 250 ms.
   Varying path length kept the clock advancing from edit 10 (4.119 s) to 14
   (6.886 s). Simulating c4xPlugin.renderError by returning error text on
   edit 8 removed the SVG between edit 7 (1.623 s) and 9 (0.174 s).
   This fails continuity. A key alone cannot keep a removed SVG alive.
3. SMIL follows paths and supports end events and repeats in standalone SVG.
   CSS motion paths need calculated delays and loop keyframes. Both support
   a reduced-motion media query and image embedding. JS can coordinate via
   matchMedia and path length but requires a scripting host. See
   [SVG image restrictions](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image).
   Use 1 s per stage (slow 2, fast 0.5). Structurizr uses
   [parallel blocks](https://docs.structurizr.com/dsl/cookbook/dynamic-view-parallel/),
   so suffix steps would be a separate extension. Parser.ts skips animation blocks.
4. Chrome 158.0.8127.108 via Playwright, CDP devtools.timeline trace,
   100 containers, 90 edges i→i+10 and 60 i→i+20, c4-model CLI SVG
   (135392 bytes), fit to 1280×700. Inject one repeating mpath per visible
   path, 120 rAF intervals after warmup. At 0/10/30/75/150 tokens mean
   60 fps throughout, p95 16.7/16.8/16.8/16.7/16.7 ms. No knee observed.
   150 is the largest tested count, not a universal threshold. This measures
   browser callbacks, not IDE presentation or full production flow overhead.
5. Leave edge-hit-area and editor interaction unchanged. Export motion must
   ignore pointer events. SvgBuilder already detects reverse pairs and uses
   stroke halos. Check label ink separately from line offsets.
6. Keep motion in SVG/HTML. Use the original static diagram for PNG/PDF.
   CLI png is reserved. Use rendered GIF or MP4 for Slides. Slides playback,
   PDF conversion and GitHub image proxy behaviour need manual verification.
7. Film with a separate dev script, seeking a paused SVG for each frame at
   12 fps, then palette GIF and H.264 MP4. Never require a browser in c4x.

## Export acceptance on the implementation

Chromium via the repository's Playwright Test runner sampled the actual
animation at 0.25, 1.25, 2.25, 3.5 and 4.25 s. The large fixture rendered
150 relationships with ten active streams at 120 rAF callbacks/s over
120 intervals in the performance tier. This used the bundled headless
browser, separate from the installed Chrome trace above. In installed
Chrome 158, four screenshots 300 ms apart of an img containing the demo
SVG produced four different image hashes. This is a local embedding test.
The [demo](../../../samples/animation/briefing.svg) uses saved positions
and the c4-model theme. The script produced a four-second 960×540 film
at 12 fps. The PDF check covers the generated print document.

## Markdown retest, 13 December 2026

**Go for Markdown preview** under [ADR-003](../../adr/003-markdown-playback.md).
The visual editor remains static. VS Code 1.147.0 on the same Mac with a
fresh default Strict profile and the actual development extension kept the
SVG clock advancing through label edits, a missing parenthesis and repair.
The last valid diagram remained visible alongside the error. The first error
sample was at 5.100 seconds and the first corrected one at 6.675 seconds.

Reproduce with `make test-animation-preview`. The pinned VS Code 1.128.0
host starts in a separate profile. Playwright checks token movement, inserts
an incomplete declaration and comments it out. SVG times before, during and
after the error were 1.533, 2.333 and 3.125 seconds. The large fixture in
the same Markdown preview had 150 relationships and ten active tokens.
Across 120 intervals the mean was 120 callbacks/s and p95 was 8.9 ms.
This measures animation frame callbacks on the reference Mac. It cannot
guarantee physical display rates on other hardware. Other host and platform
checks listed above remain outstanding.
