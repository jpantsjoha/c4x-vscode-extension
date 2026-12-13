import type { C4View } from '../model/C4Model';
import { resolveFlows, type FlowPlan } from '../model/flows';
import { escapeXml } from './svg-utils';

export function exportMotion(view: C4View, enabled = view.animate ?? true): FlowPlan | undefined {
    if (!enabled) { return undefined; }
    const plan = resolveFlows({ ...view, animate: true });
    return plan.sequences.length || plan.inferred ? plan : undefined;
}

export function edgeMotion(plan: FlowPlan, edge: string, path: string, stroke: string) {
    const steps = new Set<number>();
    const tokens: string[] = [];
    for (const { flow, hops, count, duration, begin } of plan.sequences) {
        const { mode, pause, dot, color = stroke, highlight } = flow.options;
        const cycle = count * duration + Number(pause ?? 1000);
        const repeat = mode !== 'once';
        const fraction = duration / cycle;
        for (const hop of hops) {
            if (hop.edge !== edge) { continue; }
            steps.add(hop.step + 1);
            if (plan.reduced) { continue; }
            const radius = dot === 's' ? 4 : dot === 'l' ? 9 : 6;
            const timing = `begin="${begin + duration * hop.step}ms" dur="${repeat ? cycle : duration}ms"`
                + (repeat ? ' repeatCount="indefinite"' : '');
            const points = hop.reverse ? '1;0' : '0;1';
            const hold = repeat && fraction < 1;
            const times = hold ? `0;${fraction};1` : '0;1';
            const motion = points + (hold ? (hop.reverse ? ';0' : ';1') : '');
            const active = hold ? '1;0;0' : '1;1';
            tokens.push(`<g class="c4x-token" pointer-events="none" opacity="0"><title>${escapeXml(flow.name)} · ${hop.step + 1}</title>
<animate attributeName="opacity" ${timing} calcMode="discrete" keyTimes="${times}" values="${active}"/>
${highlight === 'off' ? '' : `<path d="${path}" stroke="${color}" stroke-width="5" opacity=".55" fill="none"/>`}
<circle r="${radius}" fill="${color}"><animateMotion path="${path}" ${timing} calcMode="linear" keyTimes="${times}" keyPoints="${motion}"/></circle></g>`);
        }
    }
    const overlay = steps.size || plan.inferred ? `<path class="c4x-flow-static" pointer-events="none" d="${path}" stroke="${stroke}" stroke-width="5" fill="none" opacity=".65"/>` : '';
    return { steps: plan.inferred ? '' : [...steps].join('/'), svg: overlay + tokens.join('') };
}

export const motionStyle = '<style>@media (prefers-reduced-motion:reduce){.c4x-token{display:none}}@media (prefers-reduced-motion:no-preference){.c4x-flow-playing .c4x-flow-static{display:none}}</style>';
