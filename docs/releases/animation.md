# Animated relationship flows (unreleased)

Run `node cli/c4x.cjs render samples/animation/automatic.c4x -o demo.svg`.
Markdown preview, native SVG and HTML exports now follow arrows automatically. Two opposing
arrows show both directions. Dynamic order and named flows take priority.

## Migration from static exports

Exported bytes change by default. For stable snapshots or consumers that
filter SMIL, pass `--animate=off` to the CLI, set MCP `animate` to false,
add `animate: off` to the source directive, or use `animate=off` on a
Markdown fence. Explicit overrides win over the source. A system request
for reduced motion displays highlights instead of tokens.

## Playback limits

Markdown preview now keeps the last valid diagram through incomplete edits
in a bounded cache. The visual editor
and imported diagrams remain static. Set `c4x.animation.enabled` to false
to disable automatic playback in VS Code. Use `c4x.animation.spacing` to
adjust the default 20% extra clearance. Static budget fallbacks retain the base spacing. Explicit diagram and fence settings
take priority. CLI and MCP use their own defaults.
PNG and PDF omit motion. GitHub needs a committed SVG image. For Slides
use GIF or MP4.

To reproduce the demo locally with Playwright, installed Chrome and ffmpeg,
run `node scripts/film-flow.cjs demo.svg demo 5` on a trusted C4X export.
The prototype writes a five-second GIF and MP4 and refuses to overwrite
existing files. The CLI has no browser dependency.
