# ADR-002 Default arrow playback

[ADR-003](003-markdown-playback.md) updates the Markdown preview and spacing decisions.

C4X-ANIM · 12 December 2026

Changing the default changes exported bytes. Recommend a major release with
[migration notes](../releases/animation.md). Version and publication remain
release decisions. This supersedes the opt-in default in [ADR-001](001-animated-relationship-flows.md).
The [C4 notation guidance](https://c4model.com/diagrams/notation) recommends
one direction per relationship. Animation illustrates that direction.

* Native SVG export, Copy SVG, exported HTML, CLI and MCP SVG default on.
  CLI `--animate[=on|off]`, MCP `animate` boolean or HTML fence `animate=on|off`
  override the diagram directive `animate: on|off`. Explicit off reproduces
  the original static bytes. Imported formats and previews stay static. PNG
  rasterisation and PDF print documents always take static input. The CLI/MCP
  reserved png option still returns SVG with its existing notice.
* Existing named flows take priority. A named hop `a -> b` uses the first
  declared a-to-b relationship or the first b-to-a relationship backwards.
  Otherwise dynamic views use existing numbered order. All other native
  views illustrate direction with one unnumbered token. No inference from
  prose. A second opposite arrow is traversed separately. Use an explicit
  `a -> b -> a` route for a return described only in words.
* Use the view's relationship array, including repeated endpoint pairs and
  self-loops. Each distinct edge id is visited exactly once per loop. Use
  actual endpoints without expanding groups. Start with the earliest
  unvisited relationship whose source has zero incoming relationships in
  the original view. If none, take the earliest unvisited relationship.
  Follow the earliest unused outgoing relationship at each destination.
  Restart by the same rule at dead ends without drawing a connecting path.
  No edges means static. Left-to-right diagrams flow left-to-right only
  where their arrows do. Preserve saved layout and arrow geometry.
* Reuse existing SMIL with local path data, 1 second per arrow, 1 second
  between loops. Reduced-motion CSS shows static highlights only. Browser
  image contexts can animate, sanitizers may strip motion. No scripts or
  external links. Keep headless 100-element/150-edge, 2 MiB and 2s limits,
  with existing too-large or timed-out results. Limit automatic playback
  beyond 150 edges in the extension to static output with an info finding.
  Named flows retain their existing 150 simultaneous token fallback and
  1000-hop cap. Default changes must not create lint noise in empty files.
* Require deterministic fixtures including cycles, forks, disconnected
  graphs, parallel and reverse edges, explicit off identity, browser frame
  positions, static export checks and strict animation element allowlists.
  Preview work requires valid-invalid-valid continuity in Strict mode.
