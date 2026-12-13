# Generate a diagram with an installed CLI

Development build, 13 December 2026. This optional route generates C4X text from a selection or folder. Rendering and animation work locally without signing in. PNG generation still requires Gemini.

## Check readiness

Run **C4X: Provider Readiness** from the Command Palette. The view checks local executable paths, the presence of a saved Gemini key and the host chat API. It never runs a client or sends a test prompt. An environment key used in development is separate from the saved-key indicator.

![Provider Readiness showing detected clients and a validated Codex attempt in VS Code](../assets/marketplace/screenshots/provider-readiness.png)

The session list holds up to 20 recent attempts in memory. It shows a model or preset, UTC time, attempt number and outcome. A failed attempt stays visible after a successful repair or model switch. Select **Clear session history** to empty it. Restarting the extension host also clears it. C4X keeps prompts, keys and raw provider replies out of this list. A validated result still needs human review.

| Your goal | Route | What to confirm |
| --- | --- | --- |
| Generate text or a new PNG with Gemini | Default `gemini` | Run **C4X: Set Gemini API Key**. Keep the key in SecretStorage. Check account quotas and billing. |
| Reuse an editor chat model | `vscode-lm` | Run **C4X: Select AI Model** and check the host's permission prompt. |
| Use a personal or work CLI account | `cli` | Check the active account in the terminal, whether the plan covers CLI calls and whether your organisation allows the selected content to leave the machine. |
| Draw an existing diagram | No provider required | Open the source or preview. No model call is needed. |

For direct API use, start with the default text model. The [Gemini guide](GEMINI_GUIDE.md) explains discovery, replacement and failover. Never put a key in a shared project file. Installed clients can draw on their own saved credentials and their own retention policies. C4X cannot determine the billing method.

## Choose a provider

1. In a terminal, install and sign in to a supported client using your organisation's approved account. Confirm the model works there. A paid plan may have separate CLI limits.
2. Open a trusted local folder. In **User Settings**, set `c4x.ai.provider` to `cli`. Leave it at `gemini` to try the Gemini API first. If the key is missing or text generation fails, **Use installed CLI** offers a one-time switch. Cancel to stop. Your default stays the same.
3. In a scratch Markdown file, select the sentence below and run **C4X: Diagram from Selection**. Choose **Container Architecture (C2)**, then a client. For folder context, use **C4X: Generate Diagram Here (Gemini)**. The command keeps its name with the CLI setting.
4. Check the executable path, model, input list and exclusions before confirming. Review the inserted fence and open Markdown Preview. Confirm the token follows the arrow from TULIP to Billing. Set `animate=off` on the fence to compare the static rendering.

> The TULIP shop sends orders over HTTPS to Billing. Show both as containers named TULIP and Billing.

One possible result is shown below.

```c4x
%%{ c4: container }%%
graph LR
Container(tulip, "TULIP", "Web shop")
Container(billing, "Billing", "Billing service")
tulip -->|Sends orders| "HTTPS" billing
```

Compare the result with the [reviewed invoice example](../samples/animation/order-review.c4x). The example adds a return arrow. Only add that response if your system really sends it. For a longer path see the [agent request](../samples/animation/agent-request.c4x). If the destination changed, the editor closed or an insertion was refused, choose **Open draft**. Inspect the unsaved Markdown before copying it back.

## Client compatibility

| Client | Requested model or effort | macOS live check |
| --- | --- | --- |
| Codex | CLI default, medium | Generated and rendered |
| Antigravity CLI (`agy`) | Gemini 4 Neon, medium | Generated and rendered |
| Claude Code | Sonnet, medium | Sign-in required |
| Gemini CLI | Flash, CLI effort | Generated and rendered with isolated API profile. Existing Vertex profile incomplete |
| Kimi Code | Configured model and effort | Sign-in required |

Claude Code, Gemini CLI and Kimi Code are experimental. A client appearing in the picker establishes only that its executable exists. The active account, billing method, effective model and quota belong to the CLI. Gemini API success does not verify Gemini CLI sign-in.

## Privacy and recovery

- Only use trusted clients and inputs. C4X starts the selected program in a temporary directory, sends the prompt over standard input and omits inherited provider keys. The CLI can use its own saved credentials, configuration, tools and retention policy. It may charge your account. This is a network request.
- Folder requests apply the [context filters](GEMINI_GUIDE.md) and built-in guidance. Selected text is sent as selected. Remove secrets before selecting. C4X can request two syntax repairs from the same client. Cancel stops local processing. It cannot retract requests already sent.
- Missing picker entry? Check `~/.local/bin`, `~/.kimi-code/bin` or the standard Homebrew and Unix binary directories. Windows discovery supports native executables only. Shell aliases, project wrappers and remote extension hosts are unsupported.
- C4X uses a fixed executable search path. It omits inherited API keys, project and location settings, proxy variables, custom certificate settings and XDG configuration paths. A client that works in your shell may need a compatible saved profile. Check with your administrator before using an alternative client.
- If generation fails, check the CLI in a terminal for expired authentication, unsupported flags, model access and quota. C4X suppresses CLI diagnostics to avoid exposing prompt data. To revert, change the user setting to `gemini` or `vscode-lm`.
- For UAT, install the development VSIX into a separate editor profile and extensions directory. Repeat the example in VS Code and Antigravity IDE, decline once and confirm the document is unchanged. Check that an invalid edit followed by undo restores playback. Keep the published extension in your usual profile.

## Diagnose a failure

Check the first failed attempt in **C4X: Provider Readiness** before retrying. The list is newest first. A CLI can return an unrecognised error, in which case C4X gives a general hint.

| Outcome | Action |
| --- | --- |
| Authentication or access | Check the signed-in account, model entitlement and key. For Claude Code, run `claude auth status` and sign in again if needed. |
| Configuration or unavailable model | Verify the client version and preset. A Vertex profile may need project and location settings that the extension does not inherit. |
| Quota or network | Check rate limits, provider status and approved network configuration. Avoid repeated paid requests. |
| Timeout or oversized reply | Reduce the selection. Each CLI attempt has a 130-second host timeout and a 2 MiB stdout limit. |
| Invalid diagram | Review the input and the requested relationships. A text model can receive two repair prompts. |
| Cancelled | Check that the document is unchanged. A request already sent may still count against quota. |

## Reproduce the live probe

After installing repository dependencies, run only the clients you intend to contact. The probe sends a built-in synthetic example, validates the answer and requires an animated SVG and a directed relationship from TULIP to Billing. These calls can consume quota.

```sh
node scripts/test-installed-clis.cjs codex agy
node scripts/test-installed-clis.cjs claude gemini kimi
```

Run `make test-live` separately with a configured Gemini API key to exercise the direct API. Keep credentials out of logs and issue reports.
