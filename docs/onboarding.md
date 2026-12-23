# Your first C4X diagram in VS Code

[Back to the README](../README.md) · [Folder generation guide](GENERATION-QUICKSTART.md) · [User guide](USER-GUIDE.md)

**Try it without a provider first.** With C4X installed, open the [Atlas sample](../samples/hld/HLD.md) in VS Code. Press **⌘⇧P** on macOS or **Ctrl+Shift+P** on Windows and Linux to open the Command Palette. Run **Markdown: Open Preview to the Side**. Look for the Operator asking Atlas about deliveries. Preview and visual editing work without an AI key.

[Try a delivery lookup](../samples/hld/README.md). Start with a short script, pick C1, C2 or C3 and compare the HLD before and after a storage change.

## Watch C4X 2.1 in action

[![Watch the C4X 2.1 preview on YouTube. Follow a request through Drumroll in VS Code.](../assets/marketplace/screenshots/walkthrough-light.png)](https://youtu.be/01B70Ubxrqw)

[Watch the Drumroll walkthrough](https://youtu.be/01B70Ubxrqw). Use C1 to introduce the system, C2 to discuss integrations or C3 to explore one service. Pick a folder you know, check the proposed files before sending and trace one arrow back to your code.

**Preparing a handover?** [Watch the 25-second folder walkthrough (MP4)](../samples/animation/folder-to-design.mp4) or [follow the illustrated steps](#right-click-a-folder). Choose **Generate HLD (Beta)**, then **Enhance HLD with documentation** on the saved draft. Compare the two versions before saving the final draft separately.

## Find Settings

Open Settings with **⌘,** or **Ctrl+,**. Choose **User** and search for `@ext:jpantsjoha.c4x`. Select **AI Providers** in the left column. If a category name is cut off, drag the divider to the right. The screenshots show C4X 2.0.3 in VS Code.

![Light Settings with AI Providers selected and all six categories visible](../assets/marketplace/screenshots/onboarding-settings-light.png)

[See the same page in dark mode](../assets/marketplace/screenshots/onboarding-settings-dark.png)

| Section | Start here to… |
| --- | --- |
| AI Providers | Pick a generation route, text model or image model |
| Appearance | Change diagram colours, preview scale or the legend |
| Layout | Adjust spacing between elements |
| Animation and Export | Control playback and output |
| Validation | Tune advice in the Problems panel |
| Advanced Integrations | Control assistant CLI checks and MCP registration |

## Choose who handles your request

Open a trusted local project. In the Command Palette run **C4X: Select AI Provider**. The list depends on the software installed and enabled on your machine. Check the status next to the name.

At the bottom of the list, **Show AI Providers** opens the sidebar to check sign-in and change the provider order. **View all C4X settings** opens all six settings categories without changing your provider.

![Provider picker with Show AI Providers and View all C4X settings under Manage](../assets/marketplace/screenshots/onboarding-providers-dark.png)

- **Codex or Claude Code** — Sign in through the CLI you use. Run **C4X: Refresh AI Providers**, then **C4X: Select AI Provider** and choose the signed-in assistant. This puts it first among ready subscriptions. The CLI manages its model. Check the proposed recipient and files at each confirmation. A CLI may have wider access to local files.
- **Antigravity CLI 1.6.2 or 1.6.3** — Run `agy login --status` in a terminal to check the Google account and project. Run `agy login` if needed. Use **C4X: Refresh AI Providers** and **C4X: Select AI Provider → Antigravity**. Review the request and approve the executable. AGY manages the model and may use a billable Cloud project. C4X requests a separate session with file, shell, web and MCP tools denied. Global instructions and hooks may still apply, and AGY may retain history.
- **Unverified Antigravity versions or Kimi** — Select the installed assistant to open an unsaved starter prompt. Replace the folder placeholder, review access and paste the prompt into your own signed-in session. Copy the returned C4X block into Markdown and preview it. C4X leaves your provider unchanged. It cannot verify this sign-in or send the draft for you.
- **VS Code chat** — Choose this route and run **C4X: Select AI Model** to pick an available editor model.
- **Automatic** — Offers Gemini first when a key is saved. For a subscription instead, use **Choose subscription…** when offered. Run **C4X: Show AI Providers** to check availability.

![The Kimi handoff draft before you replace the project folder](../assets/marketplace/screenshots/onboarding-kimi-light.png)

## Use a Gemini project key and change models

1. In [Google AI Studio](https://aistudio.google.com/apikey), choose the intended project and create or copy its API key.
2. In VS Code run **C4X: Set Gemini API Key**. Paste it into the masked field and press Enter. C4X uses VS Code secret storage. Keep the key out of settings, source files and screenshots. Run **C4X: Clear Gemini API Key** to remove the saved key.
3. Choose **Gemini API** in **C4X: Select AI Provider**. Run **C4X: Select AI Model** for a fresh text model list. Select a model and check **AI Providers → Model**. Use **Model Strategy** to prefer that ID or follow stable releases in its tier.
4. For AI-generated PNGs, use **C4X: Select Gemini Image Model** separately. Exporting an existing diagram to PNG needs no key. If generation hits a quota, check [project limits](https://aistudio.google.com/rate-limit) or choose another approved provider. A model listing alone cannot confirm available quota.

![Empty Gemini key prompt](../assets/marketplace/screenshots/onboarding-key-light.png)

![Search for C4X Select to find the text, provider and image commands](../assets/marketplace/screenshots/onboarding-models-dark.png)

## Start with selected code

Select a function in a source file or a passage in Markdown. Right-click and choose **C4X Diagrams → Generate Diagram from Selection…**. Choose the view that answers your question. A function alone may reveal its collaborators without showing who uses the system.

![Selected Python and Markdown text with the C4X context menu and the view picker](../assets/marketplace/screenshots/selection-journey.gif)

Use **C4X: Select AI Provider** for a lasting preference. Choose a signed-in assistant such as Claude, Codex or Antigravity, or choose Gemini API and [set the model](#use-a-gemini-project-key-and-change-models). The assistant manages its own model. Check the recipient before sending.

![Select AI Provider in a light theme, with signed-in assistants, Gemini API and settings](../assets/marketplace/screenshots/choose-provider-light.png)

### Add a diagram inside Markdown

Open a saved HLD. Right-click in the editor and open **C4X Diagrams**. Choose the source that answers your question.

| What you want | Command | Where the diagram goes |
| --- | --- | --- |
| Explain a paragraph | Select the text, then **Generate Diagram from Selection…** | Below your selection. The text stays in place. |
| Draw from nearby code | Put the cursor on a blank line, then **Insert Diagram from This Folder…** | At the cursor in the saved Markdown file. |
| Start a separate design | Right-click the folder in Explorer and choose **Generate Diagram from Folder…** | In a new, unsaved Markdown tab. |

For example, add a paragraph about how Atlas checks a reason and stores it in SQLite. Select it, choose **Component Diagram (C3)** and review the request. After generation, open **Markdown: Open Preview to the Side**. Check the new arrow against [the handler](../samples/hld/atlas/server.py#L15) before saving. The generated label “Checks the reason” is too broad. The handler checks the request length and passes the decoded text to the writer. Change the label to “Checks request length” before sharing.

## Right-click a folder

In Explorer, right-click a source folder and open **C4X Diagrams**. Choose **Generate Diagram from Folder… → System Context (C1)** for a single picture or **Generate HLD (Beta)** for a handover. These are separate actions. Both stop for confirmation. **Review options** lets you change the provider for this request.

![Two routes from Explorer to the C1 and HLD confirmation screens](../assets/marketplace/screenshots/folder-journey.gif)

![Explorer folder menu with both generation commands](../assets/marketplace/screenshots/folder-generation-menu.png)

| Your question | Choose | Select |
| --- | --- | --- |
| Who uses the system? | C1 · System Context | Application root |
| Which apps and stores communicate? | C2 · Container Architecture | Related services and deployment files |
| What happens inside one service? | C3 · Component Diagram | One service or module |
| What happens during checkout? | Custom / Ask Architect | Code that shows the sequence |
| What is the overall design? | HLD | Project root with docs and code |

![Choose C1, C2, C3 or a custom question](../assets/marketplace/screenshots/folder-levels-light.png)

### Review the request

Automatic keeps complete files when the request fits. If it exceeds the smaller of your budget and the known model limit, C4X selects source excerpts locally for the requested view. The confirmation shows the recipient, file count, excerpts and estimated input. **Review options** lets you inspect the selected evidence, change providers or narrow the scope. Nothing is sent until you approve. A CLI may also ask for access on first use. These screenshots use a simulated Claude Code response.

Folder generation includes supported source, configuration, manifests and build files such as Makefiles. It skips hidden paths, Markdown, plain text, logs, PDFs and Office documents. To exclude more types across runs, add entries such as `.json` or `css` to **AI Providers → Folder Excluded Extensions**.

Use **Review by folder** to remove a subtree such as `examples/` or **Review by file type** to toggle an extension across folders. Search by name. Each row shows selected and total files and estimated source tokens. A parent includes its children. Press Enter to remove the selected files in a group, or to restore an empty group. Choose **Apply selection** to recalculate the full request including instructions. Escape discards group changes.

1. **Review files** shows which files will support the answer. Uncheck unrelated files and press Enter to apply. Use **View exclusions** when available to see why files were skipped. Check for sensitive content even when the filters found nothing.
2. **Selection mode** lets you fit automatically, include all eligible files, choose manually or prioritise locally. **Ask the model** requires Gemini. It asks separately before sending relative filenames, IDs and sizes. Names can be sensitive. You still decide whether to send the contents.
3. **Provider and model** changes this run. Check the destination again. A CLI may manage its own model and read other local files. **Set default provider…** ends this run so you can save a preference and start again.
4. **Send to model** opens a confirmation. Check the destination and estimated input before approving. Cancel at review to stop before sending code. Each retry needs fresh approval.

![Drumroll HLD with 139 excerpts and a simulated Claude Code route](../assets/marketplace/screenshots/folder-scope-light.png)

### If the request is too large

In **User Settings → Extensions → C4X → AI Providers**, set **Folder Selection** and **Folder Token Budget**. Both commands default to Automatic and 750,000 estimated input tokens. A smaller known model limit takes precedence. An unknown limit means the provider may still reject the request.

If **Send to model** is missing, check the message above the list. Select at least one file. For an oversized request, choose **Fit automatically** or **Selection mode → Prioritise locally**, remove files or switch models. When **Raise to 1,000,000 in User Settings** appears, it changes the saved budget and returns to review. Larger requests may cost more. If a provider rejects the size, reduce the input or change models.

![Choose Automatic, all eligible files, manual selection, local priority or Gemini ranking](../assets/marketplace/screenshots/folder-modes-dark.png)

### Check the result

**One diagram** opens as an unsaved Markdown draft. Run **Markdown: Open Preview to the Side** and compare the arrows with the code. Save first for in-place preview to avoid a missing-file message. If a narrow pane clips the diagram, widen it or reduce **Markdown Preview Scale**. For example, a package description of “Order Management” can suggest `C2-order-management-containers.md` in the selected project. Combined folders in one workspace root use their nearest common parent. Use **Save As** to change the destination.

**An HLD** prompts for approval per folder and saves a file such as `HLD-order-management.md`. Check the coverage, purpose, C1–C3 views and source references. If you selected only part of the project, identify which conclusions still need evidence. Trace one claim back to a file. Animation illustrates diagram relationships. Verify any proposed event order against the code before treating it as a workflow.

**Try a design review.** In the Atlas example, find the arrow from Operator to Atlas. Follow S1 to [line 2 of the sample source](../samples/hld/orders.md#L2). Does it support the stated purpose? If the design proposes a new connection, mark it as proposed and agree who owns it before merging.

![Atlas sample HLD in Markdown preview with the C1 interaction](../assets/marketplace/screenshots/onboarding-hld-light.png)

[Inspect the same interaction in dark mode](../assets/marketplace/screenshots/onboarding-hld-dark.png)

## Enhance an HLD with documentation

[Try the Atlas handover exercise](../examples/handover.md) before using your own repository. Start with a saved C4X code draft. A general Markdown design cannot be imported as a code draft.

[Watch the Drumroll design review](../assets/marketplace/screenshots/drumroll-hld.gif). Follow the request from the app to the Job API. Ask an engineer where the app reuses a chart. Ask a tester to try both an upload and a catalogue song. Which path is missing from the system context diagram?

1. Open a saved [code draft](../samples/hld/atlas/HLD-Atlas.md) in a trusted local workspace. Choose **Enhance HLD with documentation** above the title in the editor or below it in Markdown preview. Older HLDs without the code marker need a fresh generation.
2. Pick a provider for this pass. Review the suggested documents and clear any that are private or irrelevant. Check the token estimate and recipient. The request includes your saved HLD, including edits. A local assistant may have wider file access.
3. Choose **Send to model** only if you want the extra request. Charges may apply. Compare the diff with the original and choose **Save final draft** to create a sibling file. Cancel to leave the original alone.

![Atlas walkthrough from HLD generation and documentation review to a standalone C1 and an embedded C3](../assets/marketplace/screenshots/enhance-journey.gif)

The first part uses [prepared Atlas drafts](../samples/hld/atlas/HLD-Atlas-final-draft.md). The second uses Codex to generate a C1 from the folder and a C3 from selected text. The C1 label was shortened for readability. The walkthrough skips waiting time and omits a local path shown during approval. Find the proposed dashboard. The README mentions it, but the code shows only intake. Keep that distinction when you brief the team.

### Choose the final HLD layout

Open **Settings** and search for **final hld layout**. For an exact match, paste `@id:c4x.ai.finalHldLayout`. You can also run **C4X: Select AI Provider → View all C4X settings** and search there.

![Find Final HLD Layout, change a subsection to a section and restore the default](../assets/marketplace/screenshots/hld-layout-journey.gif)

| Level | Example | What you can change |
| --- | --- | --- |
| H1 | `# High-level design (C4X final draft)` | C4X supplies this title. Leave it out of the setting. |
| H2 | `## System context` | Start the outline with a section. Move existing headings to change the order. |
| H3 | `### Documented intent` | Nest under the preceding section. Change `###` to `##` to give the topic its own section. |

Copy your outline before editing. Use each supported heading at most once, one per line. Keep **System context**, **Container view**, **Component view** and **Evidence and review**. You can omit optional headings such as **Executive summary**. If you move a section, move its subsections with it.

VS Code saves changes automatically across profiles. They apply the next time you enhance a code draft. Existing files stay unchanged. To undo all customisations, hover over **Final HLD Layout**, open the gear menu and choose **Reset Setting**.

The default places system context after the summary, groups the container and component diagrams under Integration, and puts follow-up questions last. Check documentation links before treating a stated intention as implemented behaviour.

## Change diagram colours

Run **C4X: Change Theme** and choose **C4 Model** for outlined elements with distinct external accents. To choose your own colours, add a named style after `graph TB` in the diagram.

```text
elementStyle Critical $stroke="#BF101D", $color="#BF101D", $background="#FFF6F6", $legend="Critical service"
```

Open **Edit C4 diagram**, select a node and choose **Colour styles → Apply Critical**. Check the node, key and Tags field. **Remove Critical** removes that tag. **Save Changes** writes the staged tags. Reopen to verify. The menu appears for eligible colour styles declared in the diagram. Edit the rule to change its colours everywhere that tag is used.

## Edit, validate and share

**Choose an arrow path in the 2.1.1 preview.** Click an arrow or focus it and press Enter. Under **Relationship**, choose **Right angles** or **Straight**. Drag either blue handle to the middle of another side of its box, or use **Start side** and **End side**. Select **Save Changes** and reopen the diagram to check the connection. Set all three fields to **Auto** to restore automatic routing. **Reassign** connects a different box.

1. Choose **Edit C4 diagram** under a preview, move an element and choose **Save Changes**. Check the preview and reopen the diagram to verify the position. Save the Markdown document if VS Code still marks it as modified.
2. Open **View → Problems**. C1–C3 control detail. Lint severity controls how advice appears. For example, C4X-L001 flags missing descriptions and C4X-L002 flags missing technology. Add the details where known.
3. Under **Validation → Lint: Rules**, add a rule ID and choose `info`, `warning`, `error` or `off`. Use the setting gear to reset. [Browse the rules](C4X-LINT-RULES.md).
4. Search the Command Palette for **C4X: Export**. Open the exported file and check labels, contrast and arrowheads at the size your audience will use.

![Validation settings with lint enabled and the per-rule Add Item control](../assets/marketplace/screenshots/onboarding-validation-dark.png)
