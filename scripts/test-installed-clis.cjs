// Opt-in live probe. Only the built-in synthetic example below is sent.
// node scripts/test-installed-clis.cjs codex agy
require('./register-unit-ts');
const Module = require('node:module');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
    return name === 'vscode' ? require.resolve('../src/__tests__/__mocks__/vscode') : resolve.call(this, name, ...args);
};
const { clients, discoverClients, completeCli } = require('../src/ai/providers/installedCli');
const { buildOutgoingRequest } = require('../src/ai/outgoingRequest');
const { runRepairLoop, ATTEMPTS_PER_MODEL } = require('../src/ai/generationLoop');
const { c4xParser } = require('../src/parser/C4XParser');
const { checkC4xSource } = require('../src/cli/renderSource');

async function main(ids) {
    if (!ids.length || ids.some(id => !clients.some(client => client.id === id))) {
        throw new Error('Choose one or more of codex, claude, agy, gemini, kimi.');
    }
    const available = await discoverClients([process.cwd()]);
    const source = { kind: 'selection', label: 'Synthetic example' };
    const outgoing = await buildOutgoingRequest({
        files: [{ path: 'example.txt', content: 'The TULIP web shop sends orders to the Billing service using HTTPS.' }],
        instruction: 'Create a C4 Container diagram with two containers named TULIP and Billing. Show the one relationship between them.',
        source,
    }, 'built-in');
    const token = { isCancellationRequested: false, onCancellationRequested: () => ({ dispose() {} }) };
    for (const id of new Set(ids)) {
        const client = available.find(c => c.id === id);
        try {
            if (!client) throw new Error('CLI missing');
            const text = await runRepairLoop(p => completeCli(client, p, token), id, outgoing.prompt, 1, ATTEMPTS_PER_MODEL, c4xParser);
            const result = checkC4xSource(text, { lint: {} });
            if (!result.svg?.includes('<animateMotion') || !/tulip/i.test(result.svg) || !/billing/i.test(result.svg)) {
                throw new Error('Missing example labels or animated relationship');
            }
            console.log('PASS', id, client.model, Buffer.byteLength(result.svg), 'SVG bytes');
        } catch (error) {
            console.error('FAIL', id, error.message);
            process.exitCode = 1;
        }
    }
}
main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
