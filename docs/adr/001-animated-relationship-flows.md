# ADR-001 Animated relationship flows

[ADR-003](003-markdown-playback.md) updates the Markdown preview and spacing decisions.

C4X-ANIM · 12 December 2026 · export-only scope for December. [ADR-002](002-default-arrow-playback.md) supersedes the initial playback default.

Today the Markdown plugin replaces a failed render with an error block. The
editor and exports share static paths, hit areas and label positions. Dynamic
relationships already have source order. The [spike](../validation/animation/README.md)
observed an SVG clock reset after the error block. Apply the S2 kill criterion.
Ship motion only in exported SVG (including inline SVG in HTML), CLI, npm
and MCP. Keep both previews and interactive editing static. Revisit preview
after stable diagram identity, last-good rendering and clock restoration pass
a valid → invalid → valid edit test in Strict mode.

Parse native flow declarations and optional animate directive into the view.
Resolve hops against existing directed relationships, preferring forward, then
reverse. Dynamic views without declarations use ordered relationships.
Branches fork and rejoin in equal-duration stages. A numbered start is the
beginning of that stage in the first cycle. Reject invalid references and cycles.
Originally opt-in. ADR-002 makes eligible exports animate by default. No workspace or live
controls in this cut.

Use declarative SMIL on the renderer's actual path geometry, with numeric
timing and local geometry copies to avoid fragment collisions across HTML
fences. CSS can suppress motion and leave a static overlay. CSS offset-path
needs manual timing and path duplication or scoped references. Script cannot
play in image contexts. Keep browser capture and ffmpeg outside core.
Limit concurrent tokens conservatively by summing each flow's widest stage.
Above 150 use a static path overlay with an informational finding. Bound total
expanded work independently. PNG and PDF take the ordinary static diagram.
Keep existing layout and positions for this cut. Separate opposing labels on
animated output only so all disabled diagrams retain identical bytes.

Acceptance requires deterministic off/on comparisons, resolved flow and error
tests, sampled browser positions and reduced motion, adapter and export checks,
local project gates and independent review. Roll back by disabling animation
or reverting the change. No publication or promotion follows from this decision.
