/**
 * C4X MarkdownIt Plugin
 * Renders ```c4x fenced code blocks as inline SVG diagrams
 */

import { readAnimationEnabled } from '../render/animationSettings';
import { flowKeyEntries } from '../render/KeyRenderer';
import { exportMotion } from '../render/flowMotion';
import type MarkdownIt from 'markdown-it';
import { c4xParser } from '../parser/C4XParser';
import { c4ModelBuilder } from '../model/C4ModelBuilder';
import { dagreLayoutEngine, resolveLayoutSpacing } from '../layout/DagreLayoutEngine';
import { SharedLayoutBudget, defaultLayoutWorker, layoutTooLongMessage, layoutWithDeadlineSync, needsLayoutWorker } from '../layout/layoutDeadline';
import { elementStyleContextFor, svgBuilder } from '../render/SvgBuilder';
import type { C4Theme } from '../themes/Theme';
import { themeManager } from '../themes/ThemeManager';
import { appendKeyToSvg, computeKeyEntries, readExportIncludeKey } from '../render/KeyRenderer';

import { parsePlantUMLtoC4Model } from '../parser/plantuml/PlantUMLAdapter';

/**
 * Options controlling how the plugin renders c4x blocks.
 */
export interface C4xPluginOptions {
    /**
     * Apply the `c4x.markdown.previewScale` factor to the wrapper max-width
     * cap. True for the VS Code Markdown preview (default); exporters pass
     * false so exported/printed diagrams keep their intrinsic size.
     */
    animatedExport?: boolean;
    /** Only live previews can retain a last valid SVG. Scope it to the open document lifetime. */
    previewDocument?: (uri: string) => object | undefined;
    applyPreviewScale?: boolean;
    /** Host protocol for document-bound edit links; omitted by exporters. */
    editLinkScheme?: string;
    /**
     * Theme to draw with, resolved on each render. Omitted by the live Markdown
     * preview, which follows the editor (dark variant in a dark editor).
     * Exporters pass the export theme so exported images use the light variant.
     */
    theme?: () => C4Theme;
}

/**
 * C4X MarkdownIt plugin
 * Registers a custom renderer for ```c4x fenced code blocks
 */
/** The synchronous layout wait of one Markdown render (preview or export), all fences together. */
const layoutBudget = new SharedLayoutBudget();

export function c4xPlugin(md: MarkdownIt, options: C4xPluginOptions = {}): MarkdownIt {
    const applyPreviewScale = options.applyPreviewScale ?? true;
    const optionsForPlugin = options;
    type Snapshot = { markup: string; policy: string };
    const previews = new WeakMap<object, Map<number, Snapshot>>();
    // Store reference to default fence renderer
    const defaultFence = md.renderer.rules.fence || function (tokens, idx, options, env, self) {
        return self.renderToken(tokens, idx, options);
    };

    // One host-blocking budget per Markdown render, shared by every fence.
    md.core.ruler.before('normalize', 'c4x_layout_budget', () => { layoutBudget.reset(); });

    // If a fence disappears, do not reuse its preview for a later fence at that line.
    md.core.ruler.after('block', 'c4x_forget_removed', state => {
        const uri = state.env?.currentDocument;
        const document = uri && optionsForPlugin.previewDocument?.(uri.toString());
        const cache = document && previews.get(document);
        if (!cache) { return; }
        const lines = new Set(state.tokens.filter(t => t.type === 'fence' && /^c4x(?:\s|$)/.test(t.info.trim())).map(t => t.map?.[0]));
        for (const line of cache.keys()) {
            if (!lines.has(line)) { cache.delete(line); }
        }
    });

    // Override fence renderer to intercept c4x blocks
    md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx];
        const info = token.info.trim();
        const parts = info.split(/\s+/);
        const lang = parts[0];

        // Only process c4x or plantuml blocks
        if (lang !== 'c4x' && lang !== 'plantuml') {
            return defaultFence(tokens, idx, options, env, self);
        }

        // Parse attributes from remaining parts (e.g. width=50% scale=0.8)
        const attributes: Record<string, string> = {};
        for (let i = 1; i < parts.length; i++) {
            const part = parts[i];
            const [key, value] = part.split('=');
            if (key && value) {
                attributes[key] = value.replace(/['"]/g, ''); // Remove quotes if present
            }
        }

        // Source positions are stable across repeated renders, unlike a counter
        // captured by this long-lived plugin instance. Bind to the preview's
        // document, never whichever text editor happens to have focus.
        const documentUri = env?.currentDocument;
        const editHref = lang === 'c4x' && optionsForPlugin.editLinkScheme &&
            documentUri?.scheme === 'file' && token.map
            ? `${optionsForPlugin.editLinkScheme}://jpantsjoha.c4x/edit?${new URLSearchParams({
                document: documentUri.toString(), line: String(token.map[0]),
            }).toString()}` : undefined;

        // Render C4X diagram
        const document = documentUri && optionsForPlugin.previewDocument?.(documentUri.toString());
        const result = renderC4XBlock(token.content, lang, attributes, editHref, applyPreviewScale,
            optionsForPlugin.theme, optionsForPlugin.animatedExport || !!document);
        if (!document || !token.map) { return result; }

        // Keep the SVG in its original DOM position through incomplete edits.
        // Never substitute earlier markup in a file export or another document.
        const line = token.map[0];
        const previous = previews.get(document) ?? new Map<number, Snapshot>();
        const saved = previous.get(line);
        // A parse failure prevents resolving view.animate. Reuse a known
        // animated result only while every input to the policy is unchanged.
        const source = token.content.trimStart();
        const directive = source.startsWith('%%{') ? /^%%\{[^}]*\}%%/.exec(source)?.[0] : '';
        const policy = JSON.stringify([info, directive, readAnimationEnabled()]);
        if (saved && saved.policy === policy && result.startsWith('<div class="c4x-error"') &&
            result.includes('<strong>C4X Parse Error</strong>')) {
            return saved.markup + '<p role="status">Showing the last valid C4X diagram.</p>' + result;
        }
        previous.delete(line);
        if (result.includes('<animateMotion ') && result.length + policy.length <= 512 * 1024) {
            if (previous.size >= 16) { previous.delete(previous.keys().next().value!); }
            previous.set(line, { markup: result, policy });
            previews.set(document, previous);
        }
        return result;
    };

    return md;
}

// Bounds mirrored in package.json (c4x.markdown.previewScale) — a drift-pin
// test in src/__tests__/markdown/c4xPlugin.test.ts keeps them in sync.
export const PREVIEW_SCALE_DEFAULT = 0.5;
export const PREVIEW_SCALE_MIN = 0.2;
export const PREVIEW_SCALE_MAX = 1.0;

/**
 * Resolve the c4x.markdown.previewScale setting, falling back to the default
 * when the vscode configuration API is unavailable (unit tests, exports) or
 * the value is not a finite number within [0.2, 1.0].
 * Exported so PreviewPanel can reuse the same validated read for the
 * Markdown-bound editor's initial zoom (#134).
 */
export function readMarkdownPreviewScale(): number {
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const vscodeApi = require('vscode');
        if (!vscodeApi.workspace) {
            return PREVIEW_SCALE_DEFAULT;
        }
        const config = vscodeApi.workspace.getConfiguration('c4x') as {
            get<T>(key: string, defaultValue?: T): T | undefined;
        };
        const value = config.get<number>('markdown.previewScale', PREVIEW_SCALE_DEFAULT);
        if (typeof value !== 'number' || !Number.isFinite(value) ||
            value < PREVIEW_SCALE_MIN || value > PREVIEW_SCALE_MAX) {
            return PREVIEW_SCALE_DEFAULT;
        }
        return value;
    } catch {
        return PREVIEW_SCALE_DEFAULT;
    }
}

/** A non-negative CSS length or percentage, e.g. `50%`, `640px`, `30em`. */
export function isCssLength(value: string): boolean {
    return /^\d+(?:\.\d+)?(?:px|%|em|rem|vw|vh)?$/.test(value);
}

/**
 * Render a C4X code block as inline SVG
 * @param source C4X-DSL source code
 * @param lang Language identifier (c4x or plantuml)
 * @param attributes Optional rendering attributes (width, height, scale, zoom)
 * @param editHref Document-bound host URI; absent in exported HTML
 * @param applyPreviewScale Whether to apply the c4x.markdown.previewScale factor to the width cap
 * @returns HTML string with inline SVG or error message
 */
function renderC4XBlock(source: string, lang: string, attributes: Record<string, string> = {}, editHref: string | undefined = undefined, applyPreviewScale = true, themeOf?: () => C4Theme, animatedExport = false): string {
    try {
        let model;

        if (lang === 'plantuml') {
            // Parse PlantUML source
            model = parsePlantUMLtoC4Model(source);
        } else {
            // 1. Parse C4X syntax
            const parseResult = c4xParser.parse(source);
            // 2. Build C4 Model IR
            model = c4ModelBuilder.build(parseResult, 'markdown-block');
        }

        // 3. Check if model has any views
        if (!model.views || model.views.length === 0) {
            return renderError('No views found in diagram');
        }

        // 4. Layout the first view (synchronous - Dagre layout is actually sync!)
        const view = model.views[0];
        const enabled = attributes.animate === 'on' ? true : attributes.animate === 'off' ? false : view.animate ?? readAnimationEnabled();
        const motion = animatedExport && lang === 'c4x' ? exportMotion(view, enabled) : undefined;
        const spacing = resolveLayoutSpacing(!!motion);
        // The theme's font decides where element text wraps (#340), so the
        // layout and the SVG use the same theme.
        const theme = themeOf ? themeOf() : undefined;
        // A large view lays out in the worker, which the host waits for at most
        // the preview budget (#454); the message replaces the diagram.
        const workerSpec = needsLayoutWorker(view) ? defaultLayoutWorker() : undefined;
        let layout;
        if (workerSpec) {
            const allowed = layoutBudget.remaining();
            if (allowed <= 0) {
                // Earlier fences spent the render's blocking budget: no wait for this one.
                return renderError(layoutTooLongMessage(view), 'C4X Layout Deadline');
            }
            const waitStart = Date.now();
            const outcome = layoutWithDeadlineSync(view, { ...(theme ? { theme } : {}), spacing }, workerSpec, allowed);
            layoutBudget.spend(Date.now() - waitStart);
            if (outcome.status === 'timed-out') {
                return renderError(outcome.message, 'C4X Layout Deadline');
            }
            if (outcome.status !== 'ok') {
                return renderError(outcome.status === 'failed' ? outcome.message : 'Layout cancelled.', 'C4X Layout Error');
            }
            layout = outcome.layout;
        } else {
            layout = dagreLayoutEngine.layoutSync(view, { ...(theme ? { theme } : {}), spacing });
        }

        // 5. Render SVG
        // c4x.export.includeKey (#327): the Markdown preview and the HTML and
        // PDF exports built on this plugin add the key below the diagram.
        const includeKey = readExportIncludeKey();
        const plainSvg = svgBuilder.build(layout, { theme, view, motion });
        let rawSvg = plainSvg;
        if (includeKey) {
            const keyTheme = theme ?? themeManager.getCurrentTheme();
            rawSvg = appendKeyToSvg(plainSvg, computeKeyEntries(layout, keyTheme, elementStyleContextFor(layout, view, keyTheme)).concat(flowKeyEntries(motion, keyTheme)), keyTheme, layout.width);
        }
        // The key can be wider than a narrow diagram; the document grows to it.
        const intrinsicWidth = includeKey
            ? Number(/viewBox="0 0 ([\d.]+)/.exec(rawSvg)?.[1] ?? layout.width)
            : layout.width;

        // Strip XML declaration — not valid inside an HTML document
        const svg = rawSvg.replace(/^\s*<\?xml[^?]*\?>\s*/, '');

        // Apply size overrides. Always cap the wrapper at the layout's
        // intrinsic width scaled by c4x.markdown.previewScale (#128): the
        // stylesheet gives the SVG width: 100%, so the diagram renders at the
        // configured fraction of its natural size, shrinks further to fit
        // narrow preview columns, but is never upscaled beyond the cap.
        // A smaller explicit width= still wins — CSS resolves width and
        // max-width to the minimum of the two. Exporters skip the scale so
        // exported/printed diagrams keep their intrinsic size.
        const scale = applyPreviewScale ? readMarkdownPreviewScale() : 1;
        let style = `max-width: ${Math.round(intrinsicWidth * scale)}px;`;
        // Fence attributes reach a style attribute, so only a plain length or
        // number is used: no url(), no extra declaration (#362).
        if (attributes['width'] && isCssLength(attributes['width'])) {
            style += `width: ${attributes['width']};`;
        }
        if (attributes['height'] && isCssLength(attributes['height'])) {
            style += `height: ${attributes['height']};`;
        }
        if (attributes['scale'] && /^\d+(?:\.\d+)?$/.test(attributes['scale'])) {
            style += `transform: scale(${attributes['scale']}); transform-origin: top left;`;
        }

        // Add zoom hint capability
        const zoomClass = attributes['zoom'] === 'false' ? '' : 'zoomable';

        // Build "Edit C4 diagram" affordance for c4x blocks.
        // Markdown Preview does not enable arbitrary command: links. Route
        // through the host URI handler with an explicit document and fence line.
        // The toolbar appears on hover via CSS defined in c4x.css.
        const editAffordance = editHref !== undefined
            ? `<div class="c4x-edit-toolbar" role="toolbar" aria-label="C4 diagram actions">` +
              `<a href="${editHref.replace(/&/g, '&amp;')}" ` +
              `class="c4x-edit-button" title="Edit C4 diagram in visual editor" ` +
              `aria-label="Edit C4 diagram in visual editor (opens visual editor panel)">` +
              `✏ Edit C4 diagram` +
              `</a>` +
              `</div>`
            : '';

        // 6. Wrap in container div — SVG first, then optional edit toolbar.
        return `<div class="c4x-diagram ${zoomClass}" style="${style}">${svg}${editAffordance}</div>`;

    } catch (error) {
        // Show error inline in the markdown preview
        const errorMessage = error instanceof Error ? error.message : String(error);
        return renderError(errorMessage);
    }
}

/**
 * Render an error message for display in markdown
 */
function renderError(message: string, title = 'C4X Parse Error'): string {
    return `
<div class="c4x-error" role="alert">
    <div class="c4x-error-header">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#dc2626" stroke-width="2" fill="#fee"/>
            <path d="M10 6V11M10 14V14.5" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <strong>${escapeHtml(title)}</strong>
    </div>
    <pre class="c4x-error-message">${escapeHtml(message)}</pre>
</div>`.trim();
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(unsafe: string): string {
    return unsafe
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
