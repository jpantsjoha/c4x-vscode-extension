/** Keep VS Code configuration out of the CLI and MCP renderers. */
export function readAnimationEnabled(): boolean {
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const vscode = require('vscode') as typeof import('vscode');
        return vscode.workspace.getConfiguration('c4x').get<boolean>('animation.enabled', true) !== false;
    } catch {
        return true;
    }
}
