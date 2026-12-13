import * as vscode from 'vscode';
import { buildOutgoingRequest, describeOutgoing, type GenerationRequest } from '../outgoingRequest';
import { ATTEMPTS_PER_MODEL, runRepairLoop } from '../generationLoop';
import { c4xParser } from '../../parser/C4XParser';
import { c4ModelBuilder } from '../../model/C4ModelBuilder';
import { completeCli, discoverClients, type Installed } from './installedCli';

async function pickClient(): Promise<Installed | undefined> {
    if (!vscode.workspace.isTrusted || vscode.env.remoteName) {
        throw new Error('Installed CLIs require a trusted, local workspace.');
    }
    const roots = (vscode.workspace.workspaceFolders ?? []).map(folder => folder.uri.fsPath);
    const available = await discoverClients(roots);
    if (!available.length) { throw new Error('No supported CLI executable found. Install a CLI, sign in, then restart the editor.'); }
    return (await vscode.window.showQuickPick(available.map(client => ({
        label: client.name, description: client.model, detail: client.executable, client,
    })), { title: 'C4X: choose an installed CLI for this request', ignoreFocusOut: true }))?.client;
}

export async function runCliGeneration(request: GenerationRequest): Promise<string | undefined> {
    const client = await pickClient();
    if (!client) { return undefined; }
    const outgoing = await buildOutgoingRequest(request, 'built-in');
    const detail = [
        client.model + '\n' + client.executable,
        ...describeOutgoing(outgoing, request.source, 'C4X built-in guidance and syntax rules.'),
        'The CLI uses its own account, tools and retention settings. It may store prompts or incur charges. ' +
        'Use only trusted inputs. C4X may send up to two syntax repairs to this same CLI.',
    ].join('\n\n');
    const send = 'Generate with ' + client.name;
    if (await vscode.window.showInformationMessage('Send this request to ' + client.name + '?', { modal: true, detail }, send) !== send) {
        return undefined;
    }
    return vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification, title: 'C4X: ' + client.name, cancellable: true,
    }, async (progress, token) => {
        try {
            const result = await runRepairLoop(prompt => completeCli(client, prompt, token),
                client.name, outgoing.prompt, 1, ATTEMPTS_PER_MODEL, c4xParser, progress);
            if (token.isCancellationRequested) { return undefined; }
            const model = c4ModelBuilder.build(c4xParser.parse(result), 'generated');
            if (!model.views[0]?.elements.length || model.diagnostics?.some(d => d.severity === 'error') || result.includes('```')) {
                throw new Error('Invalid diagram');
            }
            return result;
        } catch {
            if (token.isCancellationRequested) { return undefined; }
            throw new Error(client.name + ' did not return a valid diagram. Check CLI sign-in, version, model access and quota. No provider was switched.');
        }
    });
}
