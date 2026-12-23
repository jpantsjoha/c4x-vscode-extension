# Generate with your Gemini key

Use a Gemini API key from your own Google Cloud project, so project-level controls apply to the data. Your call, not ours.

## Set it up

1. Create a key in the Google Cloud project your organisation chose (or in [Google AI Studio](https://aistudio.google.com/) for a personal one).
2. Run **C4X: Set Gemini API Key** and paste it. C4X keeps it in VS Code SecretStorage, never in a settings file. **C4X: Clear Gemini API Key** removes it.
3. Run **C4X: Insert Diagram from This Folder…**. C4X shows the request first, and one generation makes up to 6 requests: 3 on each of 2 models (the failover model, after the first fails).

More on models and limits: [Gemini guide](../GEMINI_GUIDE.md).

## A key wins

With `c4x.ai.provider` at `auto` (the default), a stored key wins, even when a Claude Code or Codex subscription is signed in. A `GEMINI_API_KEY` environment variable counts as a key too.

To force it, set `c4x.ai.provider` to `gemini`: C4X then never starts an assistant. To use a subscription instead, see [Generate with your assistant subscription](generate-with-your-assistant-subscription.md); set `c4x.ai.provider` to `subscription` to ignore the key.

## Where your data goes

The request goes to the Gemini Developer API (`generativelanguage.googleapis.com`) under your Google Cloud project's Gemini API terms. Check your tier: Google's terms treat unpaid and paid use differently. C4X uses the Gemini Developer API, with no regional or residency commitment.

Source: Google, Gemini API Additional Terms of Service, <https://ai.google.dev/gemini-api/terms> (redirects to <https://aistudio.google.com/docs/terms>), read on 2026-11-24, effective date shown 23 March 2026. Read then: unpaid use may be used to improve Google's products, with human review; paid use is not used for that and is logged for a limited time for policy and legal needs. Terms change, so read the page for your tier.

## What C4X stores

The key, in SecretStorage on your machine. Nothing about your requests. There is no telemetry.
