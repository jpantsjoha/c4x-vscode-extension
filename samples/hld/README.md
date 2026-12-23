# From a folder to a design you can check

## Compare two stages of a handover

Open [Atlas intake](atlas/server.py), then compare its [code draft](atlas/HLD-Atlas.md) and [final draft for review](atlas/HLD-Atlas-final-draft.md). Both examples use the C4X renderer with prepared responses. Follow the SQLite citation to the insert statement. Check the dashboard claim against the [README](atlas/README.md) and the backup risk against the [operating notes](atlas/docs/operations.md). Only intake is implemented. [Replay the steps](../../docs/onboarding.md#enhance-an-hld-with-documentation).

The older delivery lookup below is a separate example with numbered evidence.

## Preview Atlas without an AI account

Open [the Atlas design](HLD.md) in VS Code with C4X installed. Run **Markdown: Open Preview to the Side**. Find the Operator in C1, then trace the call from Harness through the MCP server to Context Store in C2. Compare it with [the original brief](orders.md). Line 4 gives the order of calls. Without it, the inventory alone would leave the order open.

Both files are Markdown. Folder generation skips documentation, so use the code below for a fresh draft.

## Try a handover with real code

A colleague asks, “If we change where we store delivery records, what breaks?” Save this as `lookup.js` in a new empty folder named `delivery`. Open that folder in VS Code. You can read the example without installing Node.js.

```js
// A dispatcher checks a delivery status from the terminal.
const { readFileSync } = require('node:fs');

function readDeliveries() {
  return JSON.parse(readFileSync('deliveries.json', 'utf8'));
}

function lookup(id) {
  return readDeliveries()[id] ?? 'Unknown delivery';
}

console.log(lookup(process.argv[2]));
```

To run it locally with Node.js, save `{"A42":"Dispatched"}` as `deliveries.json` beside the script. From that directory, run `node lookup.js A42`. Expect `Dispatched`. Try `node lookup.js B99` for `Unknown delivery`. The JSON file is optional for diagram generation.

1. Right-click **delivery → C4X Diagrams → Generate HLD (Beta)** in Explorer. Use a trusted local workspace and an approved provider.
2. Check the recipient and estimated input. Under **Review options**, confirm that `lookup.js` is included. Cancel here to practise without sending code. Otherwise approve the request and open the validated Markdown design in preview.
3. Check the source reference for the file read. The storage change starts in `readDeliveries`. Does the draft invent an API, a database server or a queue? Follow each arrow back to the code.
4. For a single editable diagram, use **Generate Diagram from Folder…**. Choose one question below. Save the unsaved draft before sharing it.

| Audience and question | View | Evidence to look for |
| --- | --- | --- |
| Operations · Who gets an answer? | C1 | A dispatcher uses the delivery lookup tool. |
| Architecture · What depends on storage? | C2 | The terminal application reads a local JSON file. |
| Developer · Where would I make the change? | C3 | Lookup delegates file access to the reader inside the application. |
| Support · What happens for an unknown ID? | Custom / Ask Architect | Ask “Trace the lookup for B99.” A missing key returns the fallback when the file is readable. |

A small script may support only a few views. A review question is useful when the code leaves a boundary unclear. These are checks for the draft, not guaranteed model output.

## Check what changed

In a copy, replace the file read with `return { A42: 'Dispatched' };` and remove the unused import and JSON file. Generate another HLD. The dispatcher still gets the same answer, but the file dependency should disappear. Compare the two designs before accepting the change.

[See how Automatic handles larger projects](../../docs/onboarding.md#if-the-request-is-too-large) · [Choose a provider](../../docs/GENERATION-QUICKSTART.md#choose-a-generation-provider)
