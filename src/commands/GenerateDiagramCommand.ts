import { classifyFailure, remedies } from '../ai/providerDiagnostics';
import { localCliAllowed } from '../ai/providerSetting';
import type { GenerationRequest } from '../ai/outgoingRequest';
import * as vscode from 'vscode';
import * as path from 'path';
import { GeminiService } from '../ai/GeminiService';
import { CodeContextExtractor } from '../ai/CodeContextExtractor';
import { ensureApiKey } from '../ai/AuthService';
import { readGenerationProvider } from '../ai/providerSetting';
import { type ContextSource, type OutgoingRequest, buildOutgoingRequest, describeOutgoing } from '../ai/outgoingRequest';
import { DEFAULT_MODEL, PRO_MODEL } from '../ai/models';

export const GEMINI_CONFIRM_BUTTON = 'Send to Gemini';

/**
 * Ask before a Gemini generation request leaves the machine, showing exactly
 * what it carries (#392). Resolves true only when the user chose to send.
 */
export async function confirmGeminiRequest(outgoing: OutgoingRequest, source: ContextSource): Promise<boolean> {
    const model = vscode.workspace.getConfiguration('c4x.ai').get<string>('model') || DEFAULT_MODEL;
    const detail = [
        `Model: Gemini "${model}" through Google's Gemini API, with your API key. If that model is withdrawn C4X may use a current one, and if it fails C4X tries "${model === PRO_MODEL ? DEFAULT_MODEL : PRO_MODEL}" once; each attempt sends this same request.`,
        ...describeOutgoing(outgoing, source, outgoing.files.some(file => file.role === 'guidelines')
            ? 'C4X\'s syntax rules. Your workspace guideline files listed below replace the built-in guidance.'
            : 'C4X\'s built-in guidance and syntax rules. No workspace file other than those listed is sent.'),
    ].join('\n\n');
    const answer = await vscode.window.showInformationMessage('Send this request to Gemini?', { modal: true, detail }, GEMINI_CONFIRM_BUTTON);
    return answer === GEMINI_CONFIRM_BUTTON;
}

export class GenerateDiagramCommand {
    private geminiService: GeminiService;
    private contextExtractor: CodeContextExtractor;
    private context: vscode.ExtensionContext;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.geminiService = new GeminiService(context);
        this.contextExtractor = new CodeContextExtractor();
    }
    /**
     * Rebuild the Gemini client after the stored key changes. Each command owns
     * its own service instance, so both must be refreshed or one keeps a stale
     * client and fails while the other works.
     */
    /** Model ids this API key can actually reach. Empty on any failure. */
    public async discoverModels() {
        return this.geminiService.discoverModels();
    }

    public async refreshCredentials(): Promise<void> {
        await this.geminiService.refreshCredentials();
    }


    public async generateFromMarkdown(editor: vscode.TextEditor) {
        await this.runGeneration(editor, 'folder');
    }

    public async generateFromSelection(editor: vscode.TextEditor) {
        await this.runGeneration(editor, 'selection');
    }

    private async runGeneration(editor: vscode.TextEditor, mode: 'folder' | 'selection') {
        if (!editor) { return; }

        // Capture input and insertion destination before any prompt or provider call.
        const { document, selection } = editor;
        const wasActive = vscode.window.activeTextEditor === editor;
        const version = document.version;
        const text = mode === 'selection' ? document.getText(selection) : undefined;
        if (mode === 'selection' && !text?.trim()) {
            vscode.window.showErrorMessage('No text selected.');
            return;
        }
        try {
            const provider = await this.chooseProvider();
            if (!provider) { return; }
            const request = await this.prepareRequest(document, text, provider === 'gemini');
            if (!request) { return; }
            const code = await this.generate(provider, request);
            if (!code) { return; }
            await this.insertOrRecover(editor, { document, selection, version, wasActive }, code);
        } catch (error) {
            vscode.window.showErrorMessage('Generation failed. ' + (error instanceof Error ? error.message : remedies.failed));
        }
    }

    private async insertOrRecover(editor: vscode.TextEditor, target: {
        document: vscode.TextDocument;
        selection: vscode.Selection;
        version: number;
        wasActive: boolean;
    }, code: string): Promise<void> {
        const { document, selection, version, wasActive } = target;
        const position = selection.isEmpty ? selection.active : selection.end;
        if ((wasActive && vscode.window.activeTextEditor !== editor) || document.isClosed || editor.document !== document || document.version !== version ||
            (selection !== editor.selection && !selection.isEqual?.(editor.selection))) {
            await this.recover(code);
            return;
        }
        const literal = code.replace(/[\\$}]/g, '\\$&');
        const snippet = new vscode.SnippetString('\n```c4x\n' + literal + '\n```\n');
        try {
            if (await editor.insertSnippet(snippet, position)) { return; }
        } catch { /* The editor may have closed while the edit was pending. */ }
        await this.recover(code);
    }

    private async chooseProvider() {
        const provider = readGenerationProvider();
        if (provider !== 'gemini' || await this.geminiService.checkReady()) { return provider; }
        let switchToCli = false;
        const key = await ensureApiKey(this.context, localCliAllowed() ? async () => { switchToCli = true; } : undefined);
        if (switchToCli) { return 'cli' as const; }
        if (!key) { return undefined; }
        await this.geminiService.saveKey(key);
        vscode.window.showInformationMessage('Gemini connected successfully!');
        return provider;
    }

    private async recover(code: string): Promise<void> {
        const action = 'Open draft';
        const choice = await vscode.window.showWarningMessage(
            'The destination changed or refused the edit. Your document was left untouched.', action);
        if (choice === action) {
            const draft = await vscode.workspace.openTextDocument({ language: 'markdown', content: '```c4x\n' + code + '\n```\n' });
            await vscode.window.showTextDocument(draft);
        }
    }

    private async prepareRequest(document: vscode.TextDocument, selectionText: string | undefined, recommend: boolean): Promise<GenerationRequest | undefined> {
        let recommendedTypes: string[] = [];
        let recommendedDirection: 'TB' | 'LR' | undefined;
        let confidence = 0;
        if (recommend && selectionText !== undefined) {
            const result = await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification, title: 'Analyzing context...', cancellable: false,
            }, async () => this.geminiService.recommendDiagramType(selectionText));
            recommendedTypes = result.types;
            recommendedDirection = result.direction;
            confidence = result.confidence;
        }

        // Smart Auto-Detection: Skip dropdown if high confidence single recommendation
        let selection: { text: string, depth: number } | undefined;

        if (selectionText !== undefined && recommendedTypes.length === 1 && confidence >= 0.7) {
            // Auto-select based on AI recommendation
            const typeMap: Record<string, { text: string, depth: number }> = {
                'C1': { text: 'Create a C4 System Context (Level 1) diagram.', depth: 2 },
                'C2': { text: 'Create a C4 Container (Level 2) diagram.', depth: 1 },
                'C3': { text: 'Create a C4 Component (Level 3) diagram.', depth: 1 }
            };
            selection = typeMap[recommendedTypes[0]];

            // Show notification of auto-detection
            vscode.window.showInformationMessage(
                `Auto-detected: ${recommendedTypes[0]} diagram (${Math.round(confidence * 100)}% confidence)`
            );
        } else {
            // Show dropdown for user selection
            selection = await this.promptForInstruction(recommendedTypes);
        }

        if (!selection) { return; }

        const { text: instruction, depth } = selection;

        if (selectionText !== undefined) {
            const name = path.basename(document.uri.fsPath);
            return {
                files: [{ path: 'Selected_Context_from_' + name, content: selectionText }],
                source: { kind: 'selection', label: 'Selected text from ' + name },
                instruction, ...(recommendedDirection ? { direction: recommendedDirection } : {}),
            };
        }
        const folder = vscode.Uri.file(path.dirname(document.uri.fsPath));
        const { files, excluded } = await this.contextExtractor.extractContextDetailed(folder, depth);
        return { files, excluded, instruction, source: { kind: 'folder', label: vscode.workspace.asRelativePath(folder) } };
    }

    private async generate(provider: ReturnType<typeof readGenerationProvider>, request: GenerationRequest): Promise<string | undefined> {
        if (provider === 'vscode-lm') {
            const { runLanguageModelGeneration, vscodeLanguageModelUi } = await import('../ai/providers/vscodeLanguageModelFlow');
            const host = vscode as unknown as import('../ai/providers/vscodeLanguageModel').LanguageModelHost;
            return runLanguageModelGeneration(host, vscodeLanguageModelUi(host), request);
        }
        if (provider === 'gemini') {
            const outgoing = await buildOutgoingRequest(request, 'workspace');
            if (!(await confirmGeminiRequest(outgoing, request.source))) { return; }
            try {
                return await this.geminiService.generateDiagramFromPrompt(outgoing.prompt);
            } catch (error) {
                const reason = remedies[classifyFailure(error)];
                const action = 'Use installed CLI';
                const choice = await vscode.window.showWarningMessage(
                    'Gemini generation failed. ' + reason + ' See C4X: Provider Readiness for recent attempts.',
                    ...(localCliAllowed() ? [action] : []));
                if (choice !== action) { return; }
            }
        }
        const { runCliGeneration } = await import('../ai/providers/cliFlow');
        return runCliGeneration(request);
    }

    private async promptForLevel(): Promise<'C1' | 'C2' | 'C3' | undefined> {
        const items = [
            { label: 'System Context (C1)', description: 'Big picture: Users & Systems', value: 'C1' },
            { label: 'Container (C2)', description: 'Applications & Databases', value: 'C2' },
            { label: 'Component (C3)', description: 'Internal Modules & Classes', value: 'C3' }
        ];

        const selection = await vscode.window.showQuickPick(items, {
            placeHolder: 'Select Diagram Level'
        });

        return selection ? (selection.value as 'C1' | 'C2' | 'C3') : undefined;
    }

    private async promptForInstruction(recommendations: string[] = []): Promise<{ text: string, depth: number } | undefined> {
        const baseItems = [
            { label: 'System Context (C1)', type: 'C1', description: 'High-level systems & actors (Scans 1 level - broad overview)', instruction: 'Create a C4 System Context (Level 1) diagram.', depth: 1 },
            { label: 'Container Architecture (C2)', type: 'C2', description: 'Apps, services & DBs (Scans 2 levels - find all containers)', instruction: 'Create a C4 Container (Level 2) diagram.', depth: 2 },
            { label: 'Component Diagram (C3)', type: 'C3', description: 'Classes & modules (Scans 3 levels - detailed structure)', instruction: 'Create a C4 Component (Level 3) diagram.', depth: 3 },
            { label: 'Custom / Ask Architect...', type: 'CUSTOM', description: 'Describe what you want (e.g. "Focus on Cloud")', instruction: 'CUSTOM', depth: 2 }
        ];

        // Sort items: Recommended first
        const sortedItems = baseItems.sort((a, b) => {
            const aRec = recommendations.includes(a.type);
            const bRec = recommendations.includes(b.type);
            if (aRec && !bRec) { return -1; }
            if (!aRec && bRec) { return 1; }
            return 0;
        });

        // Add visual indicators
        const displayItems = sortedItems.map(item => {
            if (recommendations.includes(item.type)) {
                return { ...item, label: `$(star-full) ${item.label}`, description: `Recommended for your selection. ${item.description}` };
            }
            return item;
        });

        const selection = await vscode.window.showQuickPick(displayItems, {
            placeHolder: recommendations.length > 0 ? 'Gemini recommends the following based on your selection:' : 'Select Diagram Type or Ask Custom Question'
        });

        if (!selection) { return undefined; }

        if (selection.instruction === 'CUSTOM') {
            const customText = await vscode.window.showInputBox({
                placeHolder: 'e.g. "Show me the authentication flow", "Visualize cloud infrastructure"',
                prompt: 'Describe the architecture diagram you want to generate'
            });
            return customText ? { text: customText, depth: 2 } : undefined;
        }

        return { text: selection.instruction, depth: selection.depth };
    }
}
