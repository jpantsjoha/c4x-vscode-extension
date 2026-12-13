# C4X 1.9.3 UAT preview

This preview combines animated flows, optional generation through installed clients and dependency security updates. The stable release remains 1.9.2. Use a separate profile and extensions directory so the preview does not replace your regular installation.

## Try the preview

Download the VSIX and SHA256SUMS from the same GitHub prerelease. Run these commands from the download directory on macOS. On Linux, use `sha256sum -c SHA256SUMS` for the checksum.

```sh
shasum -a 256 -c SHA256SUMS
profile=$(mktemp -d)
code --user-data-dir "$profile/data" --extensions-dir "$profile/extensions" --install-extension c4x-1.9.3-uat.1.vsix
code --user-data-dir "$profile/data" --extensions-dir "$profile/extensions"
```

In that window, open a trusted local example folder. Try the [invoice example](../../samples/animation/order-review.c4x) in Markdown Preview. Follow the separate request and response arrows. Set `animate=off` on the fence to compare. See [animation and export limits](animation.md) for GitHub and Slides.

Run **C4X: Provider Readiness**. The inventory is local. For text generation, the [client runbook](../CLI-GENERATION.md) explains how to choose a client and confirm the data sent. Gemini remains the default. Check your account, costs and data policy first. Try editing during generation and recover the response in a separate draft. Close the preview profile to return to your usual installation.

## Security and compatibility

- Updated fast-uri in the bundled MCP server and plugin, plus Hono, its Node adapter and ip-address in the dependency graph. Package presence alone does not establish exploitability.
- Updated esbuild, glob and dependencies used by packaging, tests and documentation. Removed the obsolete glob type stub and the [withdrawn picomatch exception](https://github.com/advisories/GHSA-fc5q-39xc-vjpf).
- Both production and full pnpm audits reported zero known advisories on 13 December 2026. The local check now fails on any reported severity. Results can change as advisories are published.
- The preview VSIX uses version 1.9.3 and the prerelease flag. The extension and bundled MCP server share the same candidate version. Manual accessibility, export appearance, Windows, Linux and additional provider coverage remain open.
