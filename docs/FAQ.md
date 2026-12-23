# Frequently Asked Questions (FAQ)

**Version**: 1.8.0
**Last Updated**: 2026-11-13

This document answers common questions about the C4X extension.

---

## General

### Q: What is C4X?

A: C4X is a VS Code extension that makes creating C4 Model diagrams as easy as using Mermaid. It provides a simple, text-based DSL (Domain-Specific Language) called C4X-DSL, a real-time preview, and offline-first functionality.

### Q: Why not just use Mermaid?

A: While Mermaid is fantastic for many diagram types, it doesn't have native support for the specific semantics of the C4 Model (like Person, Software System, Container, Component, and boundaries). C4X provides a Mermaid-inspired syntax but is purpose-built for C4, resulting in a more streamlined experience and better layout for C4 diagrams.

### Q: Is C4X free?

A: Yes, C4X is free and open-source, licensed under the MIT License.

---

## Technical

### Q: Does C4X require Java, Docker, or an internet connection?

A: No. C4X is designed to be completely offline-first. It bundles all necessary components (parser, layout engine) and runs entirely within VS Code. You do not need to install Java, Docker, or have an active internet connection to use it.

### Q: What layout engine does C4X use?

A: C4X uses Dagre.js (hierarchical graph layout), a powerful, production-grade layout engine that excels at hierarchical diagram layout, which is perfect for C4 diagrams.

### Q: How does the Markdown integration work?

A: The extension includes a `MarkdownIt` plugin that is automatically used by VS Code's built-in Markdown previewer. It finds code blocks fenced with `c4x` and replaces them with the rendered SVG diagram on the fly.

---

## Layout & Positioning

### Q: Why does the layout change when I reorder my code?

A: C4X uses **Dagre** (a directed graph layout engine) which is deterministic but sensitive to input order. Specifically, the order in which you define **relationships** determines the left-to-right ordering of sibling nodes.

-   **Defined First** -> Appears Left
-   **Defined Later** -> Appears Right

You can use this behavior to fine-tune your diagrams without absolute positioning. See [Examples: Ordering & Layout Control](./EXAMPLES-ORDERING.md) for visual demonstrations.

### Q: Can I manually position elements?

A: **Yes (v1.1+)!** You can use the `$x` and `$y` attributes to enforce specific coordinates, overrides the automatic layout engine.
- Example: `Component(Name, "Label", "Tech", $x="100", $y="200")`

### Q: Can I have horizontal flows inside a vertical diagram?

A: **Yes (v1.1+)!** You can use `direction LR` (or `TB`, `RL`, `BT`) inside any `subgraph` to control its internal layout direction independently of the main diagram. See the [Layout Guide](./EXAMPLES-LAYOUT.md) for details.

---

## Syntax

### Q: Can I use my existing Mermaid diagrams with C4X?

A: Not directly, but the migration is very simple. C4X uses a Mermaid-inspired syntax, but requires C4-specific types for elements. For example, where in Mermaid you might have `A[User]`, in C4X you would write `User[User<br/>Person]`. See the [C4X-DSL Syntax Reference](./c4x-syntax.md) for more details.

### Q: How do I use Cloud Icons (AWS/Azure/GCP)?

A: **Yes (v1.1.6+)!** C4X supports PlantUML-style sprites natively.
To use an icon, you MUST use the **Function/Macro Syntax** instead of the Bracket syntax:
- **Correct**: `Container(S3, "My Bucket", "AWS S3", $sprite="aws-s3-bucket")`
- **Incorrect**: `S3[My Bucket<br/>Container...]` (Sprites are not supported in brackets)

**Pro Tip:** Type `sprite="` inside any C4X block to trigger **Autocomplete** and see the full list of available 100+ icons!

### Q: What C4 levels are supported?

A: C4X has full support for:

- **Level 1: System Context** diagrams (`system-context`)
- **Level 2: Container** diagrams (`container`)
- **Level 3: Component** diagrams (`component`) -- shipped in v1.0+

### Q: How do I create boundaries (like a System Boundary)?

A: You can create boundaries in Container (C2) diagrams using the `subgraph` keyword, which is inspired by Mermaid's syntax.

```text
subgraph MySystem {
    WebApp[Web App<br/>Container]
    Database[Database<br/>Container]
}
```

---

## Future

### Q: Will C4X support other DSLs like Structurizr or PlantUML?

A: Yes, and it already does. C4X imports Structurizr DSL and C4-PlantUML and previews them beside native `.c4x`. Imported formats keep their original file untouched: layout changes go to a sidecar file. See [PlantUML C4 examples](./EXAMPLES-PLANTUML.md) and the [roadmap](./ROADMAP.md) for what comes next.

### Q: Where can I find the extension on the VS Code Marketplace?

A: C4X is on the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=jpantsjoha.c4x) and on [Open VSX](https://open-vsx.org/extension/jpantsjoha/c4x) as `jpantsjoha.c4x`. Search for "C4X" in the Extensions view, or run `code --install-extension jpantsjoha.c4x`.

---

## AI & Gemini

### Q: Where do I enter my Gemini API key?

Press `Cmd+Shift+P` (`Ctrl+Shift+P` on Windows and Linux) and run **`C4X: Set Gemini API Key`**.

It is deliberately not a setting. VS Code settings are plain text and sync
across machines, so the key lives in the editor's encrypted SecretStorage
instead. The old `c4x.ai.apiKey` setting is deprecated and greyed out; any
value left in it is migrated to secure storage on the next activation and the
setting is cleared.

To replace an expired key, run the same command again: it overwrites what is
stored and the change takes effect immediately, without reloading the window.
To remove a key entirely, run **`C4X: Clear Gemini API Key`**.

 Integration

> **See [Gemini AI Guide](./GEMINI_GUIDE.md)** for the complete AI Model Configuration guide and DSL reference.

### Q: How do I change the AI model?

A: Run **C4X: Select AI Provider** to choose a route. For Gemini, use **C4X: Select AI Model** for text or **C4X: Select Gemini Image Model** for images. These commands request a fresh list. You can also enter IDs in `c4x.ai.model` and `c4x.ai.imageModel`.

The default is `gemini-helium`.

### Q: Do I need a paid Gemini API key?

A: Preview and visual editing work without a key. For generation, access, charges and limits depend on the provider and account. Check [Gemini project limits](https://aistudio.google.com/rate-limit) before sending a large request. Paid accounts can also have quotas.

### Q: Is my code private when using AI?

A: Review the destination and selected evidence before approval. A Gemini key uses the Gemini Developer API under your project’s terms. A signed-in CLI can send code to its provider and may have wider local access. Use an account approved for your project.

### Q: My diagram generation is failing. What should I check?

A: Run **C4X: Show AI Providers**. For Gemini, use **C4X: Set Gemini API Key** and refresh the model list. A listed model can still be unavailable. Check quota for a rate limit error. For an input size error, review a smaller selection or use Automatic. [Troubleshoot folder generation](GENERATION-QUICKSTART.md#if-you-get-stuck).

### Q: Can I generate with my Claude Code subscription?
A: Yes. With no Gemini key set, Generate can run a signed-in Claude Code after one consent; a stored key (or `GEMINI_API_KEY`) wins under `auto`. Force `subscription` to ignore the key. Codex is supported too. Whose terms apply depends on the account the tool is signed into; C4X cannot tell enterprise from personal. See [Generate with your assistant subscription](how-to/generate-with-your-assistant-subscription.md).

### Q: Can I use OpenAI models?
A: For folder generation, choose a signed-in Codex CLI through **C4X: Select AI Provider**. The Gemini key field accepts Google credentials only.

### Q: How does folder generation select code?

A: Explorer folder generation scans eligible files recursively. Automatic keeps complete files when they fit and selects excerpts for the requested view when needed. Use **Review options** to inspect the scope. The Markdown insertion command has separate sampling rules. [Try it with sample code](../samples/hld/README.md).

### Q: How do I choose a diagram type?
A: For editable diagrams, choose a level before any selected text goes to a provider. Use C1 for people and systems, C2 for applications and data stores, and C3 for the components within one application. PNG generation uses Gemini to analyse the selection after you approve.

### Q: Why does my diagram sometimes generate Horizontally (LR) and sometimes Vertically (TB)?
A: The **Smart Layout Engine** (v1.1.3+) optimizes for readability:
- **Small Diagrams (4 nodes or fewer)**: Defaults to **Horizontal (Left-Right)** to save vertical space.
- **Large Diagrams (5+ nodes)**: Defaults to **Vertical (Top-Bottom)** to avoid horizontal scrolling.
- **Input Matching**: If your text looks like a horizontal flow (`A -> B -> C`), the AI matches that direction.

### Q: Does the AI validate its own output?
A: Yes. C4X implements **Self-Validation with Auto-Correction**:
1. Generated diagrams are parsed using the C4X syntax validator.
2. If syntax errors are detected, the error message is fed back to the model.
3. The model attempts to self-correct (up to 3 retries).
4. If validation still fails, a clear error message guides you to check model settings.

### Q: What is Visual Diagram Generation?
A: This feature (v1.2.0+, updated v1.3.0) uses Gemini image models to generate **PNG images** of C4 diagrams directly from text descriptions, without writing any DSL code.

The default image model is `gemini-3.1-flash-image` (Nano Banana 2). You can switch to `gemini-3-pro-image` (Nano Banana Pro) for higher quality, or `gemini-3.1-flash-lite-image` for the lowest latency and cost, via the `c4x.ai.imageModel` setting.

**How it differs from C4X-DSL:**

| C4X-DSL (Default) | Visual Generation |
|-------------------|-------------------|
| Outputs SVG via parser | Outputs PNG via AI |
| Deterministic | Slight variations between runs |
| Requires DSL syntax | Natural language input |
| Works offline | Requires API + network |
| Editable code | Non-editable image |

See the [Visual Diagram Guide](./DIAGRAM-WITH-GEMINI-IMAGE.md) for details.

### Q: How do I use Visual Diagram Generation?
A:
1. Select text describing your architecture in a markdown file.
2. Right-click and choose "C4X: Generate and Insert PNG with Gemini…".
3. The AI generates a PNG and embeds it in your markdown.

The AI automatically detects the C4 level (C1/C2/C3) from your context.

### Q: Why is my visual diagram Vertical instead of Horizontal?
A: C4X v1.2.8+ uses a **Smart Layout Algorithm**:
- **4 entities or fewer**: Defaults to **Horizontal (Left-Right)** to emphasize flow.
- **5+ entities**: Defaults to **Vertical (Top-Bottom)** to manage density.
- **Linear Flows**: If your text describes a sequence (e.g. "A -> B -> C"), it follows that direction.

## Troubleshooting

### Q: My diagram isn't rendering. What should I do?

A: First, check for syntax errors. The preview panel will usually display a specific error message. If you don't see one, please consult the [Troubleshooting Guide](./TROUBLESHOOTING.md) for more detailed steps.
