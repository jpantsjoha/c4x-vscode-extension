# Generate with your assistant subscription

Use the Antigravity, Claude Code or Codex plan you already have, with no Gemini key. The [route you choose](README.md#choose-your-route) determines which terms apply.

## Who it is for

- **Teams with an approved plan.** Your organisation has already approved an enterprise Claude Code or Codex plan, and your security team has reviewed it. C4X runs that tool as you.
- **Individuals on a personal plan.** The same steps work with a personal subscription.

C4X cannot tell an enterprise account from a personal one. It runs whichever account the tool is signed into.

## What ships today

| Assistant | Support in 2.1.7 |
|---|---|
| Claude Code | Supported |
| Codex | Supported |
| Antigravity | Native generation with a signed-in CLI 1.6.2 or 1.6.3. Other versions use manual handoff. |
| Kimi | Manual handoff only. Copy the prompt and run it in Kimi. |

## Set it up

1. Install the assistant's command-line tool and sign in. For Claude Code, run `claude` in a terminal; for Codex, run `codex login`.
2. Run **C4X: Select AI Provider** and choose a supported, signed-in Antigravity, Claude Code or Codex installation. This saves your preference even when a Gemini key is stored.
3. Open the **AI Providers** view in the Explorer. It lists each assistant, whether C4X found it, and whether it is signed in. Run **C4X: Refresh AI Providers** after you install or sign in. The status bar shows the active route as `C4X AI: …`; click it to open the view.
4. Run **C4X: Insert Diagram from This Folder…** or **C4X: Generate Diagram from Selection…**. Check the assistant and file list before approving the request.

### Order, and turning one off

- **Order.** Drag the rows in the AI Providers view, or use Move Up and Move Down. The first installed, enabled and signed-in assistant wins. Default order: `claude`, `agy`, `codex`, `kimi` (`c4x.ai.providerOrder`).
- **Turn one off.** List it in `c4x.ai.providers.disabled`.
- **Turn the route off.** Set `c4x.ai.allowSubscriptionCLIs` to `false`. C4X then starts no assistant and runs no sign-in check. This is a machine-scope setting that you control. It is not an enterprise policy: an administrator cannot lock it today.
- **Install in an odd place.** Point `c4x.ai.cli.paths` at the binary. A workspace cannot set this.

Nothing starts when VS Code opens. C4X checks for assistants on first use, or when you run **C4X: Refresh AI Providers**, and only in a trusted workspace.

## First use

Check the assistant, account and executable before approving access. The first-use prompt and repeat checks depend on the route. A changed binary or version can trigger a new prompt.

## What is sent

- Review the selected text or folder scope and the destination. The request includes C4X guidance. For HLD enhancement, review the saved draft and the documents you selected.
- Check for confidential material yourself. Filters can miss secrets.
- A selected-text diagram can take up to three requests if it needs repair. Each request can count against your plan. A separate documentation review also uses your provider.

### What the assistant can access

**Antigravity** uses your signed-in Google account or Cloud project. Charges may apply. C4X requests a separate session with file, shell, web and MCP tools denied. The CLI may load global instructions or hooks and retain session history.

**Codex** runs in a read-only sandbox. It can run commands that read local files outside the working folder and send what it reads to OpenAI. Instructions embedded in code can influence those commands.

**Claude Code** remains subject to your organisation's managed settings. C4X cannot disable them.

**Kimi** requires manual handoff. Check the prompt before pasting it into Kimi.

## Where your data goes

Whichever account the tool is signed into. Your organisation's policy and the vendor's terms for that plan apply. C4X cannot tell enterprise from personal. See the [data-flow table](README.md#choose-your-route).

## When a request fails

| Message | What to do |
|---|---|
| No signed-in assistant was found. | Sign in (`claude` in a terminal), then run **C4X: Refresh AI Providers**. |
| Sign in to Claude Code: run `claude` in a terminal | Your session ended. Sign in again. |
| Sign in to Codex: run `codex login` in a terminal | Your Codex session ended. Sign in again. |
| Claude Code reports a usage or rate limit… | Wait, or pick another provider. |
| Claude Code reports the service is overloaded… | Wait a moment and retry. |
| Claude Code took too long to answer and was stopped. | Retry. The limit is 120 seconds. |
| C4X could not start Claude Code. | Check it is installed, or set `c4x.ai.cli.paths`. |
| The assistant's answer was not valid C4X after repair attempts. | Retry. Nothing was inserted. |
| Subscription assistants are turned off… | Set `c4x.ai.allowSubscriptionCLIs` to `true`, or change the provider. |

### Try next provider

After a usage limit, an overload or a sign-in failure, the error offers **Try next provider: …** when another assistant is ready. C4X never switches by itself. Choosing it starts a new attempt with its own consent and request dialog, and declining sends nothing.

## A Gemini key wins, and how to force the subscription

With `c4x.ai.provider` at `auto` (the default), a stored Gemini key, or a `GEMINI_API_KEY` environment variable, wins even when a subscription is signed in. To use the subscription anyway, set `c4x.ai.provider` to `subscription`. That route uses assistants only and never a key. If none is ready, C4X says so and does not fall back to the key. To use the key route, see [Generate with your Gemini key](generate-with-your-gemini-key.md).

PNG image generation always uses Gemini.
