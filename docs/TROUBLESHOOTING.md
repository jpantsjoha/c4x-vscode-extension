# Troubleshooting Guide

**Version**: 1.8.0
**Last Updated**: 2026-11-13

This guide helps you resolve common issues with the C4X extension.

---

## Preview Panel Issues

### Issue: The preview panel is blank, empty, or shows a loading indicator that never disappears

**Cause**: The preview panel may fail to render if there are syntax errors in the diagram source or if the extension host is not running correctly.

**Solution**:

1. Confirm the extension is running: open a `.c4x` file or a Markdown file with a `c4x` fenced block.
2. Ensure you have built the extension: `make build`.
3. If you see parse errors:
    - Check `%%{ c4: ... }%%` view directive and `graph TB|BT|LR|RL`
    - Verify element syntax `ID[Label<br/>Type]` and relationship syntax `From -->|Label| To`

### Issue: The preview panel shows an error message like "Cannot read properties of undefined."

**Cause**: This can happen if a relationship references an element `ID` that does not exist.

**Solution**:

1. **Check Relationship IDs**: For every relationship (`FromID --> ToID`), ensure that both `FromID` and `ToID` match the `ElementID` of an element defined in your diagram.
2. **Verify Element IDs**: Remember that `ElementID` is case-sensitive.

### Issue: The preview does not update after I save the file

**Cause**: The file watcher might not be running correctly, or there could be a deeper issue with the extension host.

**Solution**:

1. **Run the Command Manually**: Open the Command Palette (`Ctrl+Shift+P`) and run **C4X: Open Preview** again.
2. **Reload the Window**: Use the **Developer: Reload Window** command from the Command Palette to restart the extension host.
3. **Restart VS Code**: A full restart can sometimes resolve persistent issues.

---

## Conflicting Extensions

### Issue: Markdown preview shows "!No PlantUML server" error

**Cause**: The **PlantUML (jebbs.plantuml)** extension is installed and trying to render `plantuml` code blocks inside Markdown files, but conflicts with C4X or lacks a configured server.

**Solution**:

1. **Option A (Recommended)**: Disable or uninstall the `jebbs.plantuml` extension for this workspace if you only need C4X rendering.
2. **Option B**: Configure the PlantUML extension to use the public server in your `.vscode/settings.json`:
    ```json
    "plantuml.server": "https://www.plantuml.com/plantuml"
    ```

---

## Markdown Integration Issues

### Issue: The C4X diagram is not rendering in the Markdown preview; it just shows the code block

**Cause**: Markdown fenced-block rendering requires workspace trust and the correct code fence syntax.

**Solution**:

1. Verify your code fences use exactly ` ```c4x ` (no extra spaces or characters).
2. Ensure the workspace is trusted (VS Code may block extension scripts in untrusted workspaces).
3. Try reloading the window: **Developer: Reload Window** from the Command Palette.

---

## Performance Issues

### Issue: The preview is slow to update for very large diagrams

**Cause**: While C4X is fast, extremely large diagrams (hundreds of elements) can take longer to parse and lay out.

**Solution**:

1. **Check Diagram Size**: For diagrams with over 200 elements, expect a minor delay (over 500ms).
2. **Break Down Diagrams**: Very large diagrams can be difficult for anyone to read. Consider breaking them down into smaller, more focused diagrams (e.g., separate C2 diagrams for different parts of a system).
3. **File an Issue**: If you believe performance is slow for a reasonably sized diagram, please [file an issue on GitHub](https://github.com/jpantsjoha/c4x-vscode-extension/issues) with an example file.

---

## Installation / Build Issues

### Issue: `pnpm` not found or install fails with npm cache permissions

**Solution**:

```bash
nvm use                          # Node version from .nvmrc
corepack enable
corepack prepare pnpm@10.18.3 --activate
pnpm install --frozen-lockfile
make build
```

### Issue: Tests fail due to missing harness

**Solution**:

- Ensure dev dependencies are installed: `pnpm install`
- Run: `make test` (activates VS Code test runner)  
- For the browser (Playwright) suite run `make test-e2e`; `make quick-check` and `make check` are the gates to pass before a pull request (see [CONTRIBUTING.md](../CONTRIBUTING.md)).

---

## AI generation routes

### Issue: "No signed-in assistant was found."

**Solution**: sign in to Claude Code (run `claude` in a terminal) or Codex (run `codex login`), then run **C4X: Refresh AI Providers**. Or set a Gemini key.

### Issue: A usage or rate limit message (quota)

**Solution**: wait and retry. When another assistant is ready, the error offers **Try next provider**; C4X never switches by itself.

### Issue: `c4x.ai.provider` is "subscription" and C4X will not use my Gemini key

**Solution**: that is the setting. `subscription` never uses a key. Sign in to an assistant, or set the provider to `auto` or `gemini`.

### Issue: The AI Providers view shows "not checked" in an untrusted workspace

**Solution**: C4X checks assistants only in a trusted workspace, and only when `c4x.ai.allowSubscriptionCLIs` is on. Trust the workspace, then run **C4X: Refresh AI Providers**. Steps: [assistant subscription](how-to/generate-with-your-assistant-subscription.md).

## Other Issues

### Issue: The extension seems to have crashed or is unresponsive

**Solution**:

1. **Check the C4X Output channel**: open **View > Output** and choose **C4X** in the dropdown. C4X logs preview and AI errors there, and it sends no telemetry.
2. **Open Developer Tools**: Use the **Help > Toggle Developer Tools** menu in VS Code to open the console.
3. **Check for Errors**: Look for any red error messages in the console that might indicate what went wrong.
4. **Report the Issue**: Please [file an issue on GitHub](https://github.com/jpantsjoha/c4x-vscode-extension/issues) and include the error message and steps to reproduce it.

---

## Contact & Support

If your issue is not listed here, please reach out:

- **GitHub Issues**: [Create a new issue](https://github.com/jpantsjoha/c4x-vscode-extension/issues)
