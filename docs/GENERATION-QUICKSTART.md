# Generate a diagram or design from a folder

**Start with the question you need to answer.** Open a trusted local workspace. Right-click the application folder in Explorer and choose **C4X Diagrams**. You can also find these commands in the Command Palette under **C4X**.

| I need to know | Choose | Best starting point |
| --- | --- | --- |
| Who uses the system and why? | Generate Diagram from Folder… → System Context (C1) | Project root with a package manifest and integrations |
| Which apps and stores communicate? | Generate Diagram from Folder… → Container Architecture (C2) | Related services and deployment files |
| How does one application work? | Generate Diagram from Folder… → Component Diagram (C3) | One service or module, such as `src/pages` |
| What data moves through checkout? | Generate Diagram from Folder… → Custom / Ask Architect… | Code showing the sequence. Ask “Show the checkout data flow.” |
| How can I review the whole design? | Generate HLD (Beta) | Application root with runtime code and a manifest |

[Try a delivery lookup](../samples/hld/README.md). Start with a short script, pick C1, C2 or C3 and compare the HLD before and after a storage change.

**Gemini recovery.** If the confirmation names Hydrogen, C4X can retry the same input once with that model when Helium hits a quota limit or the service is unavailable. Both requests use the same Gemini key and may incur charges. This applies to folder diagrams, HLD creation and documentation enhancement. Changing providers still requires your choice.

## Choose a generation provider

1. Open a trusted local project. Run **C4X: Refresh AI Providers**, then **C4X: Select AI Provider**.
2. Select **Antigravity**, **Claude** or **Codex** to put that signed-in assistant first, even if a Gemini API key is available. The choice is saved. **Auto** uses a Gemini key if available, otherwise it looks for a signed-in assistant. **Gemini API** requires a key. Choose **View all C4X settings** at the bottom of the list to open the extension settings.
3. Check the recipient before sending. In Auto, use **Choose subscription…** when offered to switch for this request. Cancel if the recipient or scope is wrong.

### Choose a Gemini model

New installations use Gemini Helium with medium thinking. **C4X: Select AI Model** fetches the models listed for your key. Existing choices stay in place. For a folder request, check **Provider and model** before sending. If the request fails, choose another model there. A listed model can still run out of quota.

### Use Antigravity directly

A text selection sends the selected text. A folder request first shows how much code fits. Both can use the same signed-in CLI. **Refresh to check version** means C4X could not read the version. **Untested version** means the detected build needs verification. Neither message means your subscription has expired. Run **C4X: Refresh AI Providers** to check again.

Kimi opens a starter prompt. Check that a short prompt works in the Kimi CLI before sharing project files. A valid configuration alone does not confirm sign-in.

C4X 2.1 supports the signed-in **Antigravity CLI 1.6.2 and 1.6.3**. Check `agy --version` and `agy login --status` in the terminal. The desktop app and CLI can have different sign-in states. If the CLI is signed out, run `agy login`. Refresh providers after a login or update. Check that the Antigravity row says **ready**, then select it and approve the executable when prompted.

If C4X reports an unverified CLI version, check for a C4X update. A starter prompt leaves the provider preference unchanged. Kimi also uses a starter prompt. If no CLI appears, check workspace trust, Provider Order and `c4x.ai.allowSubscriptionCLIs`.

Antigravity manages its model and can bill a Google Cloud project. Check the account and project before approval. C4X requests a restricted session. Global instructions, hooks and history settings can still apply. See [provider setup](onboarding.md).

### Use a Gemini API key

For Gemini, use **C4X: Select AI Model** or **C4X: Select Gemini Image Model** to request a fresh list. The settings fields accept manual IDs. A listed model may still have a quota or access limit.

Gemini model pickers apply to API generation. They do not set the model inside an assistant CLI. Check [project limits](https://aistudio.google.com/rate-limit) if quota is exhausted.

## Try your first diagram

1. Run **C4X: Show AI Providers** to check your provider and sign-in. Choose a provider approved for this project.
2. Choose **Generate Diagram from Folder…** and a level. If C4X finds several projects, choose one. Combine folders only when you know they belong together.
3. Automatic keeps complete files when the request fits. If it exceeds the smaller of your budget and the known model limit, C4X selects source excerpts locally for the requested view. The confirmation shows the recipient, file count, excerpts and estimated input. **Review options** lets you inspect the selected evidence, change providers or narrow the scope. Nothing is sent until you approve.
4. Open **Markdown: Open Preview to the Side**. Compare labels and arrows with the source. Edit the Markdown if needed. **Save** accepts the proposed path. **Save As** lets you change it.

Folder generation includes supported source, configuration, manifests and build files such as Makefiles. It skips hidden paths, Markdown, plain text, logs, PDFs and Office documents. To exclude more types across runs, add entries such as `.json` or `css` to **AI Providers → Folder Excluded Extensions**.

Use **Review by folder** to remove a subtree such as `examples/` or **Review by file type** to toggle an extension across folders. Search by name. Each row shows selected and total files and estimated source tokens. A parent includes its children. Press Enter to remove the selected files in a group, or to restore an empty group. Choose **Apply selection** to recalculate the full request including instructions. Escape discards group changes.

## Check a route while editing

**Route one arrow.** In Edit mode, click an arrow or focus it and press Enter. Under **Relationship**, set **Arrow path** to **Right angles** to route around boxes where there is room, or **Straight** for a direct line that can cross boxes. Drag a blue handle to the middle of another side of the same box. You can also use **Start side** and **End side** with the keyboard. Choose **Auto** for any field to let C4X decide it. **Save Changes** keeps the choices with that arrow. **Discard** restores the original. Use **Reassign** only to connect a different node.

**Set diagram defaults.** Under **Diagram**, set **Default arrow path**. Choose **Follow diagram** on an arrow to inherit that path. Its start and end sides stay as selected. **Animate playback** applies to Markdown preview and animated web exports after you save. An explicit fence setting takes priority. Edit mode stays still. Expand **Diagram Stats** at the bottom for counts and timings.

Open the saved Markdown preview and select **Edit C4 diagram**. Move a node connected by a bent arrow, then nudge it with an arrow key. The line should stay attached and go around other boxes where space allows. Move a third box into a straight path and watch it reroute. Cancel the move to check the original path. Save and reopen with the obstacle in place. Automatic layout can use a straight line again if the path is clear.

## Verify before sharing

Read the proposed business purpose against the project README. Trace one arrow
to a call or configuration entry. In an HLD, follow the source references and
look for omitted systems. Missing evidence is a useful prompt for a review.
If the selection mixes independent systems, cancel and select one application.
Playback follows the diagram. It cannot confirm a real request occurred.

## Where did it go?

**One diagram opens unsaved.** A folder named `web` with the package description “Order Management” can suggest `web/C2-order-management-containers.md`. C4X uses package information, then the folder name. Several folders in one workspace root share a draft in their nearest common parent.

**Generate HLD (Beta) saves and opens a Markdown file.** Check the proposed destination before approving. For example, `HLD-order-management.md` includes purpose, C1, C2, C3 and source references. Missing evidence becomes a question. A workflow appears only when the source supports a sequence. Check the interpretation yourself. Each selected folder gets its own approval and document.

**Check the evidence.** Follow a file and line link in Business context, Container view or Component view. Several matches means the excerpt repeats. Evidence and review summarises unique files, excerpts, leading folders and file types. In the editor, **Review evidence files** searches the local inventory for one of the last ten drafts generated in this session.

In **Settings**, search for `@id:c4x.ai.finalHldLayout`. Copy the outline before editing. Move a heading or remove an optional line such as `## Executive summary`. Keep the three views and **Evidence and review**. Use `##` for a section and `###` for a subsection. VS Code saves edits automatically. Use the gear menu → **Reset Setting** to restore the default. The next documentation review uses this outline. The code draft stays unchanged.

**Add documented intent if useful.** [Enhance HLD with documentation](onboarding.md#enhance-an-hld-with-documentation) sends the saved draft and selected documents in one separately approved request. The scan starts beside the HLD and includes subfolders. It considers Markdown, plain text, reStructuredText and AsciiDoc. It skips hidden paths, ignored files, generated HLDs, PDFs and Office files. No Git history is requested. Check for sensitive content yourself. Compare the diff and save a separate final draft. Reviewer decisions remain pending.

If a name is taken, look for a suffix such as `-2`. Earlier files stay intact.

## If you get stuck

Use **C4X: Show AI Providers** to check sign-in. If Claude Code is signed out, run `claude auth login` in your terminal and refresh providers. A key that lists Gemini models can still lack generation quota. Choose an approved alternative or continue with local preview and editing.

- **No eligible files or missing views?** Select the application root for business context or a smaller service for implementation details. Include a package manifest if available.
- **Generation fails?** Check provider availability and try a smaller, related set of files.
- **Only code is visible?** Open the Markdown preview. Keep the C4X code fence in the document.
- **Need this guide again?** Run **C4X: Generation Guide**. Opening it requires no model request.
