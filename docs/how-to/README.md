# How-to guides

Task-oriented steps for users of the extension.

## Choose your route

Generate works three ways. You choose; C4X does not mandate one.

| Route | Who receives the request | Whose terms | What is sent | What C4X stores |
|---|---|---|---|---|
| Your assistant subscription (Claude Code or Codex) | The assistant's vendor | Your organisation's policy and the vendor's terms for the account the tool is signed into. C4X cannot tell enterprise from personal | The request C4X shows you; up to 3 requests per generation | Your consent (assistant, path, major version); no requests |
| Your Gemini API key (your Google Cloud project) | The Gemini Developer API | Your Google Cloud project's Gemini API terms; check your tier. No regional or residency commitment | The same request; up to 6 requests per generation (3 on each of 2 models) | The key, in SecretStorage; no requests |
| A VS Code chat model (`c4x.ai.provider` = `vscode-lm`) | The model's vendor, through VS Code | That vendor's terms for your plan | The request, confirmed in a dialog | The model id you chose |

Under the default `auto`, a stored Gemini key (or `GEMINI_API_KEY`) wins; with none, the first signed-in assistant in your order is used.

- [Generate with your assistant subscription](generate-with-your-assistant-subscription.md)
- [Generate with your Gemini key](generate-with-your-gemini-key.md)
- [Generate with a VS Code model](../GEMINI_GUIDE.md#without-a-gemini-key-use-a-vs-code-model)

## Other guides

- [Edit a C4 diagram visually](edit-a-c4-diagram-visually.md) — open the editor, change an element, review the diff, save or discard.
- [Use the c4x skill with a coding agent](../C4X-AGENT-SKILL.md) — install the skill, the loop it follows, and how it stays correct.

Syntax and examples: [documentation index](../README.md).
