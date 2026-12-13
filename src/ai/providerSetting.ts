import * as vscode from 'vscode';

export type GenerationProviderId = 'gemini' | 'vscode-lm' | 'cli';

export const PROVIDER_SETTING = 'provider';

/** The provider to use. Unknown values keep the Gemini default. */
export function readGenerationProvider(): GenerationProviderId {
    const value = vscode.workspace.getConfiguration('c4x.ai').get<string>(PROVIDER_SETTING, 'gemini');
    return value === 'vscode-lm' || value === 'cli' ? value : 'gemini';
}

export function localCliAllowed(): boolean {
    return !!vscode.workspace.isTrusted && !vscode.env.remoteName;
}
