import * as vscode from 'vscode';
import { buildOutgoingRequest, describeOutgoing, type GenerationRequest } from '../outgoingRequest';
import { ATTEMPTS_PER_MODEL, runRepairLoop } from '../generationLoop';
import { c4xParser } from '../../parser/C4XParser';
import { c4ModelBuilder } from '../../model/C4ModelBuilder';
import { completeCli, presetLabel, type Installed } from './installedCli';
import { availableClients } from './readiness';
import { classifyFailure, ProviderFailure, remedies } from '../providerDiagnostics';

async function pickClient(): Promise<Installed | undefined> {
    const available = await availableClients();
    if (!available.length) { throw new Error('No supported CLI executable found. Install a CLI, sign in, then restart the editor.'); }
    return (await vscode.window.showQuickPick(available.map(client => ({
        label: client.name, description: presetLabel(client), detail: client.executable, client,
    })), { title: 'C4X: choose an installed CLI for this request', ignoreFocusOut: true }))?.client;
}

export async function runCliGeneration(request: GenerationRequest): Promise<string | undefined> {
    const client = await pickClient();
    if (!client) { return undefined; }
    const outgoing = await buildOutgoingRequest(request, 'built-in');
    const detail = [
        client.model + '\n' + client.executable,
        ...describeOutgoing(outgoing, request.source, 'C4X built-in guidance and syntax rules.')
            .map(line => line.replace(/^Request size:/, 'Prompt before CLI formatting:')),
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
                client.name + ' · ' + client.model, outgoing.prompt, 1, ATTEMPTS_PER_MODEL, c4xParser, progress,
                (source, parsed) => {
                    const model = c4ModelBuilder.build(parsed, 'generated');
                    if (!model.views[0]?.elements.length || model.diagnostics?.some(d => d.severity === 'error') || source.includes('```')) {
                        throw new ProviderFailure('invalid');
                    }
                });
            return token.isCancellationRequested ? undefined : result;
        } catch (error) {
            if (token.isCancellationRequested) { return undefined; }
            throw new Error(client.name + ' · ' + remedies[classifyFailure(error)] + ' See C4X: Provider Readiness.');
        }
    });
}
