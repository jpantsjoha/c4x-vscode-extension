# Generate a diagram with an installed CLI

Development build, 13 December 2026. This optional route generates C4X text from a selection or folder. Rendering and animation work locally without signing in. PNG generation still requires Gemini.

## Choose a provider

1. In a terminal, install and sign in to a supported client using your organisation's approved account. Confirm the model works there. A paid plan may have separate CLI limits.
2. Open a trusted local folder. In **User Settings**, set `c4x.ai.provider` to `cli`. Leave it at `gemini` to try the Gemini API first. If the key is missing or text generation fails, **Use installed CLI** offers a one-time switch. Cancel to stop. Your default stays the same.
3. In a scratch Markdown file, select the sentence below and run **C4X: Diagram from Selection**. Choose **Container Architecture (C2)**, then a client. For folder context, use **Generate Diagram Here** instead.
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
- If generation fails, check the CLI in a terminal for expired authentication, unsupported flags, model access and quota. C4X suppresses CLI diagnostics to avoid exposing prompt data. To revert, change the user setting to `gemini` or `vscode-lm`.
- For UAT, install the development VSIX into a separate editor profile and extensions directory. Repeat the example in VS Code and Antigravity IDE, decline once and confirm the document is unchanged. Check that an invalid edit followed by undo restores playback. Keep the published extension in your usual profile.

## Reproduce the live probe

After installing repository dependencies, run only the clients you intend to contact. The probe sends a built-in synthetic example, validates the answer and requires both labels and animated SVG. These calls can consume quota.

```sh
node scripts/test-installed-clis.cjs codex agy
node scripts/test-installed-clis.cjs claude gemini kimi
```

Run `make test-live` separately with a configured Gemini API key to exercise the direct API. Keep credentials out of logs and issue reports.
