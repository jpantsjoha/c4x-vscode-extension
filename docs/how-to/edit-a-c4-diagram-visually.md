# How to Edit a C4 Diagram Visually

> **Availability:** This workflow is available in public v1.6.x releases. It
> edits native `.c4x` documents in the
> standalone C4X Preview **and** C4X fenced blocks inside Markdown `.md` files.
> Markdown is now a primary authoring surface (B18 shipped).

## Before you start

- Open a saved, valid native `.c4x` file, such as
  [`samples/visual-layout/c1-refined-metadata.c4x`](../../samples/visual-layout/c1-refined-metadata.c4x).
- Keep the source and, where used, `.c4x-layout.json` in version control.
- The semantic editor writes native C4X only. Structurizr and PlantUML remain
  layout-only and persist coordinates to a sidecar.

## Edit a C4X diagram in a Markdown file (recommended entry)

1. Open a Markdown file containing a `c4x` fenced block, such as
   [`samples/visual-c4-editor/journey.md`](../../samples/visual-c4-editor/journey.md).
2. Choose any entry point:
   - **CodeLens**: click the **✏ Edit C4 diagram in visual editor** lens that
     appears above the fence in the Markdown editor (most discoverable).
   - **Context menu**: right-click inside the Markdown editor and choose
     **Edit C4 diagram in visual editor** from the C4X group.
   - **Markdown Preview toolbar**: hover over the rendered diagram in VS Code's
     Markdown Preview; a **✏ Edit C4 diagram** link appears in the top-right
     corner. Click it.
   - **Command palette**: run **C4X: Edit C4 diagram in visual editor** with the
     cursor inside the fence.
3. The selected fence opens directly in edit mode. Move a node or change its
   properties. Animation stays in the Markdown preview while you edit.
4. **Save Changes** updates the selected fence in one undoable edit and closes
   the editor. A previously clean file saves to disk. If the file already had
   unsaved changes, save it yourself with Cmd+S or Ctrl+S when ready. The
   Markdown preview updates from the source without a manual refresh.
5. **Exit edit mode** closes an unchanged session. With a draft, choose
   **Save Changes**, **Cancel** to keep editing, or **Discard** to abandon it.
   If a save fails, check the source and resolve the reported problem before retrying.

For example, move a banking system in `samples/real-world/README.md`, save,
reopen it and move it again. Each moved function-style element should have
one `$x` and one `$y`. If an earlier build left several pairs, moving that
element to the intended position and saving again replaces the stale pairs.
Untouched nodes keep their existing values.

## Edit a native C4X diagram

1. Make the `.c4x` file active, then run **C4X: Open Preview** (or use
   `Ctrl+K V` on Windows/Linux, `Cmd+K V` on macOS).
2. In the Preview toolbar, select **Edit C4 Diagram**. The Properties
   Inspector and Staged Changes sidebar appear; diagram nodes join the keyboard
   tab order.
3. Select a node by clicking it, or focus it and press Enter. The inspector
   shows its identifier, type, label, technology, tags, sprite, and
   description.
4. Update one or more supported fields. Label and technology are limited to
   120 characters. Tags are comma-separated letters, digits, hyphens, or
   underscores (up to 20 tags); a sprite must be a name in C4X's shipped sprite
   catalogue. Fields validate as you type — an invalid value shows an inline
   error under the field and is never staged; Save stays disabled until every
   error clears. Valid edits update the node's rendered text live on the
   canvas as a staged preview, and changes appear in
   **Staged Changes**.
5. To rename an identifier, choose **Rename** next to ID. Enter a valid new
   identifier (letter or underscore first; then letters, digits, underscores).
   The dialog reports how many relationships will be rewritten. Confirming only
   stages the operation; it does not save source yet.
6. You can also move a selected node: drag it, use Arrow keys for 10 units, or
   use Shift+Arrow for 25 units. A click only selects: nothing moves or is
   staged until the pointer travels a few pixels. Shift+click additional nodes
   to build a multi-selection — dragging any selected node, or Arrow keys, then
   moves every selected element by the same delta (one staged entry per
   element). Clicking one member without dragging selects just that node;
   Escape clears the set. Position and semantic edits can be staged together.
7. Select **Save Changes**. The button disables with a "Saving…" status while
   the guarded `WorkspaceEdit` applies (one undo unit); the Preview re-renders
   from the updated source. Any failure surfaces visibly — never silently —
   with details in the **C4X** output channel. Select **Discard** to clear the
   draft without touching source.

## Review and trim staged changes

- **Un-stage one element:** every entry in **Staged Changes** has an **✕**
  button (keyboard-focusable). It removes only that element's staged edits —
  a staged move snaps the node back, and the inspector repopulates from the
  original snapshot.
- **Inspect the source diff:** expand the collapsible **Source diff** section
  in the sidebar to see a unified line diff between the original block and the
  source as it will be written, updating live as you stage or un-stage edits.
- **Zoom-to-fit:** the **Fit** toolbar button zooms and pans the canvas so all
  nodes are visible. The preview also fits the whole diagram automatically
  when it first opens, with padding that adapts to the diagram size;
  set `c4x.canvas.autoFitOnOpen` to `false` to disable the automatic fit.
  Entering edit mode re-fits the diagram if the sidebar would otherwise clip
  it — but never once you have set the zoom yourself. From then on the view
  is yours, and dragging an element leaves it exactly where you put it.
- **Exit confirmation:** toggling edit mode off with unsaved staged changes
  asks for confirmation first, so a draft is never dropped silently.
  Discarding announces the outcome in the status text.
- **Lock an element:** the **Locked** checkbox in the inspector stages a
  `$locked` metadata change; locked elements show a dashed outline and cannot
  be moved.
- **Inspect and edit a relationship:** click an arrow (or Tab to it and press
  Enter) to see its From/To/Label/Type in the sidebar. Edit the label inline;
  the change stages like any other field and persists on Save, and clearing the field stages an explicit label removal. Press
  Escape to return to the element inspector.
- **Move the legend:** the legend floats over the canvas as a draggable
  overlay (default: bottom-right corner). Drag it with the pointer, or Tab to
  it and use the arrow keys (Shift for a larger step); it lists each distinct
  style in the current diagram, with a swatch in the element's shape.
  Fit and auto-fit keep elements clear of it. Set `c4x.legend.show` to
  `false` to hide it entirely, and `c4x.export.includeKey` to `true` to add
  the same key below the diagram in exports. Relationship arrows render above nodes by
  default (`c4x.edgesOnTop`).
- **Shrink Markdown preview diagrams:** `c4x.markdown.previewScale` scales
  diagrams embedded in Markdown preview (default `0.5`, range `0.2`–`1.0`).
  A per-block `width=` attribute can shrink a diagram further but cannot
  exceed the scaled cap. Changes apply on the next Markdown preview refresh;
  HTML/PDF export and print keep the intrinsic size.

## Positioning, nesting, and what persists

- Positions you set are **respected exactly**: manually moved elements keep
  their coordinates after Save — pinned elements are strictly exempt from
  layout relaxation and label nudging.
- **Nested containers re-wrap dynamically**: moving a child inside a boundary
  updates the boundary frame during the drag, by the same rules the file is
  saved with. A frame you have positioned yourself keeps its origin — only its
  size follows the child. A size you set with `$w`/`$h` is a minimum, so the
  frame grows to fit its contents but never shrinks back below the size you
  chose. Frames nested inside other frames count too: re-wrapping an inner
  frame grows every frame above it, so `AWS Cloud > VPC > database` stays
  nested all the way out. The saved file gets the same treatment: nested
  frames re-wrap child-first on save, so every ancestor frame still contains
  its children on all four edges after the layout engine re-runs.
- **Arrow connection points stay aligned**: arrows connect to the same face
  during interactive dragging as in the host-rendered SVG post-save using
  directional flow penalty scoring.
- **Camera stability across saves**: saving does not jump or shrink your
  viewport; the camera automatically offsets coordinate shifts in the underlying
  SVG viewBox to keep your view centered on your work.
- **Your view survives a reload**: the editor remembers zoom and pan every time
  you move the camera — when a pan ends, when a wheel gesture stops, and when
  you press Fit, Reset or the zoom buttons. Reopening the panel puts you back
  where you were looking, which takes precedence over `c4x.canvas.autoFitOnOpen`:
  a diagram you have already framed is not re-fitted underneath you. If any
  saved staged change now refers to an element that is no longer in the
  diagram, the editor tells you what it dropped and frames the diagram afresh
  rather than restoring a viewport onto elements that are gone. The remembered
  view belongs to the diagram it was taken from: because the panel is reused
  when you switch documents, a draft written for another document or Markdown
  fence is discarded — camera included — instead of being applied to the wrong
  diagram. Native files and Markdown fences both use exact source content:
  changing whitespace also invalidates the remembered view and staged changes,
  with a notice. Two identical fences cannot be distinguished, so persistence
  is disabled with a warning; save before reloading or make the fences differ.
- **Recover an older draft**: an unscoped draft from the previous format remains
  unchanged until you choose **Restore legacy draft here** or **Discard legacy
  draft**. Editing waits for this choice. Restore only when the visible diagram
  is the one you were editing; the older format cannot establish that for you.
  Restoring retains moves, properties, camera and staged connect relationships,
  then records the current source identity for the next reload.
- Auto-layout only affects elements you have never positioned manually.

## Recover from an external change

Some events wait while you have staged edits and leave them in place: a theme
change, **C4X: Refresh Preview**, saving the text editor or an autosave when
the diagram source has not changed, and editing a Markdown file outside the
diagram's fence. The preview catches up once after **Save Changes** or
**Discard**, and Save can still land, because the diagram it validates
against has not changed.

Others do not keep the draft as it is. A change to the diagram source itself
raises the conflict banner described below, and Save is refused while the
draft was made against an older source. A refused Save keeps your edits on
screen and tells you why; select **Discard** to reload from source. Switching
the preview to another document discards the draft.

If the source block changes while your editor is dirty (for example you edit
the `.c4x` text directly, or the fence body in a Markdown file), an assertive
conflict banner appears and Save is disabled. Choose one of three recovery
actions:

1. **Reload source and discard draft** — drop your staged edits and reload
   from current source.
2. **View diff** — open the source-diff panel comparing your draft against the
   changed source before deciding.
3. **Rebase draft** — keep your staged edits and re-anchor them onto the new
   source. If the block can no longer be located the rebase fails with a
   descriptive message and your draft is kept in memory.

The browser acceptance baseline in
[`test/playwright/visual-c4-editor.spec.ts`](../../test/playwright/visual-c4-editor.spec.ts)
exercises this interaction with the production webview client. Native
source-round-trip and undo guarantees are exercised by the writeback transaction
tests.

## What changes in source

- **Label, technology, description** update only the matching quoted argument
  in the element declaration.
- **Tags and sprite** update only their `$tags` / `$sprite` attribute.
- **Identifier rename** updates the declaration and every native C4X arrow
  endpoint that references it. It fails before applying an edit when the new
  identifier conflicts or is invalid.
- **Moves** update `$x` / `$y` in native persistence mode, or the explicit
  sidecar in sidecar mode.

Unrelated formatting, comments, and fields remain outside the bounded edits.

## Safety guarantees

Before touching the document, every save rechecks the document revision and
the saved anchor. The writeback boundary rejects overlapping edits, validates
the updated C4X structure, and applies an inverse `WorkspaceEdit` rollback if
reparse or structural validation fails. An identifier rename and its reference
updates therefore either all apply together or leave the source unchanged.

## Troubleshooting

### Save is disabled

No changes are staged. Select a node and make a supported field or position
change first.

### Identifier rename is unavailable or rejected

Select a node in edit mode. The new identifier must be unique and use only
letters, digits, and underscores, with a letter or underscore first.

### Block not found or revision conflict

The source changed after the Preview opened, so SaveAnchor or the revision
check failed closed. Your staged edits stay on screen with the reason. Select
**Discard** (or **Reload source and discard draft** on the conflict banner),
inspect the current source, then stage the edit again.

### Sprite or tag validation error

Use a comma-separated tag list with only the allowed characters. For a sprite,
use a name from the C4X icon catalogue; unknown names are rejected rather than
silently changed.

### Draft lost after reload

Staged edits survive a webview reload: the draft is restored and announced
("Draft restored — N staged changes"). A refused Save keeps the draft on screen
and shows the reason; select **Discard** to reload from source. Closing a dirty
panel cannot be stopped: once it has closed, a warning says the staged changes
were unsaved and offers **Reopen Editor**, which restores the draft if VS Code
kept the webview state.

## Current limitations

- Markdown fenced-block editing writes back to the exact fence body. Two
  identical fences in one file (same model identity and content) are
  disambiguated by ordinal and fingerprint; if both are truly identical the
  anchor check fails closed and requires you to make them distinguishable (e.g.
  add a comment line).
- Structurizr and PlantUML are layout-only; their semantic source is never
  rewritten.
- There is no palette, connect mode, or delete operation: elements and
  relationships cannot be added or removed in the UI (deferred post-v1.6).
  Relationship labels are editable; source-diff review and conflict
  recovery are implemented.

## Run the acceptance suite

Run the browser acceptance suite (including the 14 Visual C4 Editor scenarios
and the visual-regression baseline) with:

```bash
pnpm run test:e2e
```

On macOS sandboxed environments, Playwright may need permission to launch its
local Chromium process.
