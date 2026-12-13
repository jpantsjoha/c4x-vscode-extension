import type { C4Element, C4ModelDiagnostic, C4View } from './C4Model';
import type { SourceRange } from '../writeback/SourceRange';
import { contrastRatio } from '../render/deploymentNotation';

export interface Flow {
    id: string;
    name: string;
    groups: string[][];
    options: Record<string, string>;
    range?: SourceRange;
}

interface Hop { edge: string; reverse: boolean; step: number }
interface Sequence {
    flow: Flow;
    hops: Hop[];
    count: number;
    duration: number;
    begin: number;
}
export interface FlowPlan {
    inferred?: boolean;
    sequences: Sequence[];
    reduced: boolean;
    diagnostics: C4ModelDiagnostic[];
}

const patterns = new Map([
    ['color', /^#(?:[\da-f]{3}|[\da-f]{6})$/i],
    ['mode', /^(once|loop)$/], ['speed', /^(slow|normal|fast)$/],
    ['dot', /^[sml]$/], ['highlight', /^(on|off)$/],
    ['pause', /^\d{1,6}$/], ['delay', /^\d{1,6}ms$/],
    ['start', /^(?:after:[\w-]+|[\w-]+:[1-9]\d{0,5})$/],
]);

export const AUTOMATIC_EDGE_LIMIT = 150;

/**
 * Illustrate direction without assigning semantic step numbers. A source
 * with no inbound edges starts first. Within a chain, and on cycles and
 * restarts, declaration order breaks ties. Use edge objects, not endpoint pairs,
 * so two arrows between the same nodes both play. Bounded to 150 edges.
 */
function traceArrows(edges: C4View['relationships']): Hop[] {
    const destinations = new Set(edges.map(edge => edge.to));
    const unused = new Set(edges);
    const hops: Hop[] = [];
    let at: string | undefined;
    while (unused.size) {
        const remaining = [...unused];
        const next = remaining.find(edge => edge.from === at)
            ?? remaining.find(edge => !destinations.has(edge.from))
            ?? remaining[0];
        unused.delete(next);
        hops.push({ edge: next.id, step: hops.length, reverse: false });
        at = next.to;
    }
    return hops;
}

export function resolveFlows(view: C4View): FlowPlan {
    const diagnostics: C4ModelDiagnostic[] = [];
    const sequences: Sequence[] = [];
    const problem = (code: string, message: string, flow?: Flow, severity: C4ModelDiagnostic['severity'] = 'error') =>
        diagnostics.push({ code, message, severity, range: flow?.range });
    let width = 0;
    if (!view.flows?.length) {
        if (view.animate === false) { return { sequences, diagnostics, reduced: false }; }
        if (view.relationships.length > AUTOMATIC_EDGE_LIMIT) {
            problem('C4X-L122', 'Over 150 automatic arrows. Using static highlights.', undefined, 'info');
            return { sequences, diagnostics, inferred: true, reduced: true };
        }
        if (view.relationships.length && view.type !== 'dynamic') {
            const hops = traceArrows(view.relationships);
            const flow = { id: 'arrows', name: 'Arrow direction', groups: [], options: {} };
            sequences.push({ flow, hops, count: hops.length, duration: 1000, begin: 0 });
            return { sequences, diagnostics, inferred: true, reduced: false };
        }
        if (view.relationships.length) {
            const hops = [...view.relationships].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((rel, step) => ({ edge: rel.id, step, reverse: false }));
            const flow = { id: 'dynamic', name: 'Dynamic sequence', groups: [], options: {} };
            sequences.push({ flow, hops, count: hops.length, duration: 1000, begin: 0 });
        } else if (view.animate) {
            problem('C4X-L120', 'Animation requested but there are no relationships.', undefined, 'info');
        }
        return { sequences, diagnostics, reduced: false };
    }
    const elements = new Set<string>();
    function visit(nodes: C4Element[]) {
        for (const node of nodes) {
            elements.add(node.id);
            if (node.children) { visit(node.children); }
        }
    }
    visit(view.elements);
    const edges = new Map<string, string>();
    for (const rel of view.relationships) {
        const key = rel.from + ':' + rel.to;
        if (!edges.has(key)) { edges.set(key, rel.id); }
    }
    const byId = new Map<string, Sequence>();
    let total = 0;
    for (const flow of view.flows) {
        const { options, groups, id } = flow;
        if (byId.has(id)) { problem('C4X-L119', 'Duplicate flow ' + id, flow); }
        for (const [key, value] of Object.entries(options)) {
            if (!patterns.get(key)?.test(value)) { problem('C4X-L123', 'Invalid flow option $' + key, flow); }
        }
        if (options.color && ['#fff', '#1e1e1e'].some(bg => contrastRatio(options.color, bg) < 3)) {
            problem('C4X-L121', 'Flow ' + id + ' colour has less than 3:1 contrast on light or dark backgrounds.', flow, 'warning');
        }
        const hops: Hop[] = [];
        let widest = 0;
        for (let i = 0; i < groups.length; i++) {
            const group = groups[i];
            for (const node of group) {
                if (!elements.has(node)) { problem('C4X-L118', 'Unknown flow element ' + node, flow); }
            }
            if (!i) { continue; }
            const prev = groups[i - 1];
            if (prev.length > 1 && group.length > 1) {
                problem('C4X-L123', 'Rejoin branches before another fork.', flow);
                continue;
            }
            widest = Math.max(widest, group.length, prev.length);
            total += group.length * prev.length;
            if (total > 1000) {
                problem('C4X-L123', 'Split the diagram into at most 1000 flow hops per view.', flow);
                return { sequences: [], diagnostics, reduced: true };
            }
            for (const a of prev) {
                for (const b of group) {
                    if (!elements.has(a) || !elements.has(b)) { continue; }
                    const forward = edges.get(a + ':' + b);
                    const edge = forward ?? edges.get(b + ':' + a);
                    if (!edge) { problem('C4X-L117', 'No relationship for ' + a + ' -> ' + b, flow); }
                    else { hops.push({ edge, reverse: !forward, step: i - 1 }); }
                }
            }
        }
        width += widest;
        const duration = options.speed === 'slow' ? 2000 : options.speed === 'fast' ? 500 : 1000;
        const seq = { flow, hops, count: groups.length - 1, duration, begin: parseInt(options.delay ?? '0', 10) };
        sequences.push(seq);
        byId.set(id, seq);
    }

    // Each sequence depends on at most one parent. Resolve forward references
    // iteratively so even a long chain cannot overflow the call stack.
    const pending = new Set(sequences);
    for (const root of sequences) {
        let seq: Sequence | undefined = root;
        const chain: Sequence[] = [];
        while (seq && pending.delete(seq)) {
            chain.push(seq);
            const start: string | undefined = seq.flow.options.start;
            seq = start ? byId.get(start.startsWith('after:') ? start.slice(6) : start.split(':')[0]) : undefined;
        }
        if (seq && chain.includes(seq)) { problem('C4X-L119', 'Cyclic flow start at ' + seq.flow.id, seq.flow); }
        for (const child of chain.reverse()) {
            const start = child.flow.options.start;
            if (!start) { seq = child; continue; }
            const step = start.startsWith('after:') ? seq?.count : Number(start.split(':')[1]) - 1;
            if (!seq || step === undefined || !(step >= 0 && step < seq.count + Number(start.startsWith('after:')))) {
                problem('C4X-L119', 'Unknown flow or step ' + start, child.flow);
            } else {
                child.begin += seq.begin + step * seq.duration;
            }
            seq = child;
        }
    }
    const reduced = width > 150;
    if (reduced && view.animate !== false) { problem('C4X-L122', 'Over 150 simultaneous tokens. Using static flow highlights.', undefined, 'info'); }
    return { sequences: diagnostics.some(d => d.severity === 'error') ? [] : sequences, diagnostics, reduced };
}
