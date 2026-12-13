import * as vscode from 'vscode';
import { localCliAllowed, readGenerationProvider } from '../providerSetting';
import { clearAttempts, recentAttempts, remedies } from '../providerDiagnostics';
import { clients, discoverClients, presetLabel } from './installedCli';

export async function availableClients() {
    if (!localCliAllowed()) { throw new Error('Installed CLIs require a trusted, local workspace.'); }
    return discoverClients((vscode.workspace.workspaceFolders ?? []).map(folder => folder.uri.fsPath));
}

/** Passive inventory only. Never start a client, request a model or validate a credential here. */
export async function showReadiness(context: vscode.ExtensionContext): Promise<void> {
    const local = localCliAllowed();
    const installed = local ? await availableClients() : [];
    const key = await context.secrets.get('c4x.ai.apiKey');
    const attempts = recentAttempts();
    const clear = { label: '$(trash) Clear session history' };
    const items: vscode.QuickPickItem[] = [
        { label: 'Local inventory', kind: vscode.QuickPickItemKind.Separator },
        { label: 'Gemini API', description: key ? 'Saved key' : 'No saved key', detail: 'C4X: Set Gemini API Key · text and image generation' },
        { label: 'VS Code models', description: typeof vscode.lm?.selectChatModels === 'function' ? 'Host API available' : 'Host API unavailable', detail: 'C4X: Select AI Model · vscode-lm' },
        ...clients.map(client => ({
            label: client.name, detail: presetLabel(client),
            description: !local ? 'Requires trusted local workspace' : installed.some(c => c.id === client.id) ? 'Executable found' : 'Not detected',
        })),
        { label: 'Session · UTC', kind: vscode.QuickPickItemKind.Separator },
        ...attempts.map(({model, attempt, result, time}) => ({
            label: result + ' · ' + model, description: time + ' · #' + attempt,
            detail: result === 'validated' ? 'Response accepted by the generation checks.' : remedies[result],
        })),
        ...(attempts.length ? [clear] : [{label: 'No attempts this session'}]),
    ];
    const picked = await vscode.window.showQuickPick(items, {
        title: 'C4X · Provider readiness · selected route ' + readGenerationProvider(),
        placeHolder: 'Local only. Sign-in, billing and model access are unverified.',
    });
    if (picked === clear) { clearAttempts(); }
}
