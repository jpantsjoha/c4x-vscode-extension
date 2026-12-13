# ADR-003 Markdown playback and spacing

13 December 2026. This supersedes the Markdown preview and spacing
deferrals in [ADR-001](001-animated-relationship-flows.md) and
[ADR-002](002-default-arrow-playback.md). The original spike lost the
animation clock when a syntax error removed the SVG. The [repeat test](../validation/animation/README.md)
preserved the clock through a broken edit in the real extension.

Keep an animated fence in its existing DOM position on a parse error.
Show the last valid result with a visible notice and the escaped error.
Key the cache by open document object and opening line. Remove missing
fences and retain up to 16 animated diagrams per document, each up to
524,288 UTF-16 code units. Moving a fence, closing the document, changing
to static output, exceeding these limits or a layout failure can restart
playback. Never use cached markup in exports. Keep the visual editor static
to preserve selection, drag and hit targets. No new scripts run in SVG.

Markdown and HTML fence overrides take priority over the source directive,
then the workspace setting, then the enabled default. CLI and MCP ignore
workspace settings. Increase automatic node and rank separation by 20%
for motion. The VS Code setting accepts none or a multiplier from 1 to 3.
Vector export computes this layout on demand under the preview deadline.
On failure, warn and retain the original spacing. Saved coordinates and
static exports keep their original layout. Disable playback for rollback.
