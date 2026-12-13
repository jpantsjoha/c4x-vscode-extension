// eslint-disable-next-line @typescript-eslint/no-require-imports
const Module = require('module');
const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request: string, ...args: unknown[]) {
    if (request === 'vscode') {
        return require.resolve('../__mocks__/vscode');
    }
    return originalResolveFilename.call(this, request, ...args);
};
import * as assert from 'assert';
import { setConfigurationValueForTests } from '../__mocks__/vscode';
import { resolveLayoutSpacing } from '../../layout/DagreLayoutEngine';
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import MarkdownIt from 'markdown-it';
import { c4xPlugin } from '../../markdown/c4xPlugin';
import { checkC4xSource } from '../../cli/renderSource';
import { c4xParser } from '../../parser/C4XParser';
import { c4ModelBuilder } from '../../model/C4ModelBuilder';
import { resolveFlows } from '../../model/flows';

const sequence = readFileSync('samples/animation/sequence.c4x', 'utf8');
const pair = 'graph LR\nSystem(a, "A")\nSystem(b, "B")\na --> b\n';
const render = (source: string, animate?: boolean, theme = 'classic') => checkC4xSource(source, { theme, animate, lint: {} });
const digest = (svg: string) => createHash('sha256').update(svg + '\n').digest('hex');

describe('animated SVG export', () => {
    it('preserves a3b6c62 bytes when off and has deterministic animated goldens', () => {
        const off = 'bc0c9eee6f976023869a1c829703aa16402f7a36c890a768bb9a29b0077d9d05';
        assert.strictEqual(digest(render(sequence, false).svg!), off);
        assert.strictEqual(digest(render(sequence.replace('animate: on', 'animate: off')).svg!), off);
        for (const [theme, expected] of [
            ['classic', '9eb301e628a1be7dcd3ec2dc093cd8becd8b3ec9810d64470ad3b999425be0a2'],
            ['c4-model', '88419a407d28f7fa108fb095624693232a8d78234d8322da066f719042e0d79f'],
            ['high-contrast', '378da7167dad2a126ad0d8062c28ed3c571997f4b40ad4caae478fd4de3ff1a3'],
        ]) {
            assert.strictEqual(digest(render(sequence, undefined, theme).svg!), expected);
        }
    });

    it('resolves forward references, delays and first matching edges', () => {
        const src = pair + 'a --> b\nflow ack "Ack" $start="after:f" $delay="500ms" b -> a\nflow f "Send" $speed="fast" a -> b';
        const view = c4ModelBuilder.build(c4xParser.parse(src), 'test').views[0];
        const [ack, send] = resolveFlows(view).sequences;
        assert.strictEqual(ack.begin, 1000);
        assert.deepStrictEqual(ack.hops, [{ edge: 'rel-0', step: 0, reverse: true }]);
        assert.strictEqual(send.hops[0].reverse, false);
        assert.ok(!render(src, false).svg!.includes('animateMotion'));
        assert.ok(render(src, true).svg!.includes('animateMotion'));
    });

    it('rejects broken groups, duplicate options and malformed dependencies', () => {
        for (const invalid of ['a -> (b & a)', 'a ->', '$dot="s" $dot="m" a -> b']) {
            assert.throws(() => c4xParser.parse(pair + 'flow f "F" ' + invalid));
        }
        for (const [id, tail] of [
            ['117', 'a -> a'], ['118', 'a -> missing'], ['119', '$start="after:x" a -> b'],
            ['119', '$start="f:1" a -> b'], ['119', '$start="g:2" a -> b\nflow g "G" a -> b'],
            ['119', '$start="g:1" a -> b\nflow g "G" $start="after:f" a -> b'],
            ['123', '$dot="huge" a -> b'], ['123', '$color="url(bad)" a -> b'],
            ['123', 'a -> (a & b) -> (a & b) -> a'],
        ]) {
            const result = render(pair + 'flow f "F" ' + tail, false);
            assert.strictEqual(result.status, 'invalid', tail);
            assert.ok(result.findings.some(f => f.ruleId === 'C4X-L' + id), tail);
        }
    });

    it('reports contrast, missing relationships and a static budget fallback', () => {
        assert.ok(render('graph TB', true).findings.some(f => f.ruleId === 'C4X-L120'));
        const over = render(pair + 'flow f "F" $color="#fff" a -> (' + Array(151).fill('b').join(' & ') + ') -> a', true);
        assert.ok(over.findings.some(f => f.ruleId === 'C4X-L121' && f.severity === 'warning'));
        assert.ok(over.findings.some(f => f.ruleId === 'C4X-L122' && f.severity === 'info'));
        assert.match(over.svg!, /c4x-flow-static/);
        assert.doesNotMatch(over.svg!, /animateMotion/);
    });

    it('keeps non-host Markdown and print static and honours HTML fence overrides', () => {
        const fence = (value: string) => '```c4x ' + value + '\n' + sequence + '```\n';
        const html = c4xPlugin(new MarkdownIt(), { animatedExport: true });
        assert.match(html.render(fence('animate=on')), /animateMotion/);
        assert.doesNotMatch(html.render(fence('animate=off')), /animateMotion/);
        assert.doesNotMatch(c4xPlugin(new MarkdownIt()).render(fence('animate=on')), /animateMotion/);
    });
});

describe('flow playback boundaries', () => {
    it('renders both directions, once, delayed starts and custom token sizes', () => {
        const both = render(readFileSync('samples/animation/response.c4x', 'utf8')).svg!;
        assert.match(both, /<circle r="9"[^>]*><animateMotion [^>]*begin="1000ms"/);
        assert.doesNotMatch(both, /repeatCount/);
        assert.match(both, /1: Posts order/);
        assert.match(both, /1: Accepts order/);
        const fork = render(readFileSync('samples/animation/parallel.c4x', 'utf8')).svg!;
        assert.match(fork, /keyPoints="1;0;0"/);
        assert.match(fork, /<circle r="4"[^>]*><animateMotion [^>]*keyPoints="1;0"/);
    });

    it('resolves a nested endpoint, with slow speed, zero pause and no line flash', () => {
        const view = c4ModelBuilder.build(c4xParser.parse(pair + 'flow f "F" a -> b'), 'test').views[0];
        view.elements[0].children = [view.elements.pop()!];
        assert.strictEqual(resolveFlows(view).sequences[0].hops[0].edge, 'rel-0');
        const svg = render(pair + 'flow f "F" $speed="slow" $pause="0" $highlight="off" a -> b', true).svg!;
        assert.match(svg, /dur="2000ms" repeatCount="indefinite"/);
        assert.doesNotMatch(svg, /opacity=".55"/);
    });

    it('keeps source order for equal unnumbered dynamic steps', () => {
        const view = c4ModelBuilder.build(c4xParser.parse(sequence), 'test').views[0];
        for (const rel of view.relationships) { delete rel.order; }
        assert.deepStrictEqual(resolveFlows(view).sequences[0].hops.map(h => h.edge), ['rel-0', 'rel-1', 'rel-2']);
    });

    it('rejects duplicate ids and caps total work even for one narrow flow', () => {
        const duplicate = render(pair + 'flow x "First" a -> b\nflow x "Second" b -> a', true);
        assert.ok(duplicate.findings.some(f => f.ruleId === 'C4X-L119'));
        const over = render(pair + 'flow x "Wide" a -> (' + Array(501).fill('b').join(' & ') + ') -> a', true);
        assert.strictEqual(over.status, 'invalid');
        assert.ok(over.findings.some(f => f.ruleId === 'C4X-L123' && f.message.includes('1000')));
    });
});

describe('default arrow playback', () => {
    function trace(source: string) {
        const view = c4ModelBuilder.build(c4xParser.parse(source), 'test').views[0];
        const plan = resolveFlows(view);
        assert.ok(plan.inferred);
        return plan.sequences[0].hops.map(h => h.edge);
    }

    it('starts at a source, follows forks in declaration order, restarts and visits every parallel edge', () => {
        const graph = 'graph LR\n' + ['a', 'b', 'c', 'd', 'e'].map(id => 'System(' + id + ', "Box")').join('\n')
            + '\nb --> c\na --> b\nb --> c\nc --> b\nd --> e\nb --> b';
        assert.deepStrictEqual(trace(graph), ['rel-1', 'rel-0', 'rel-3', 'rel-2', 'rel-4', 'rel-5']);
        const svg = render(graph).svg!;
        assert.strictEqual(svg, render(graph).svg);
        assert.strictEqual(svg.match(/<animateMotion/g)?.length, 6);
    });

    it('uses arrowheads even on a cycle, omits inferred numbers and leaves the opt-out static', () => {
        const source = readFileSync('samples/animation/automatic.c4x', 'utf8');
        assert.deepStrictEqual(trace(source), ['rel-0', 'rel-1', 'rel-2', 'rel-3']);
        const svg = render(source).svg!;
        assert.match(svg, />Returns receipt<\/text>/);
        assert.strictEqual(svg.match(/<animateMotion/g)?.length, 4);
        assert.doesNotMatch(render(source, false).svg!, /animateMotion/);
        assert.deepStrictEqual(trace(pair.replace('a --> b', 'a -->|Reads and updates| b')), ['rel-0']);
        assert.strictEqual(render(pair).findings.some(f => f.ruleId === 'C4X-L120'), false);
    });

    it('keeps a static fallback for large extension views and leaves explicit off untouched', () => {
        const view = c4ModelBuilder.build(c4xParser.parse(pair + 'a --> b\n'.repeat(150)), 'test').views[0];
        assert.ok(resolveFlows(view).reduced);
        assert.ok(resolveFlows(view).diagnostics.some(d => d.code === 'C4X-L122'));
        assert.deepStrictEqual(resolveFlows({ ...view, animate: false }).sequences, []);
    });
});

describe('live Markdown animation', () => {
    const doc = {};
    const env = { currentDocument: 'file:///a.md' };
    const fence = (text: string, option = '') => '```c4x ' + option + '\n' + text + '\n```\n';
    const broken = fence('System(a, "Incomplete"');
    const plugin = () => c4xPlugin(new MarkdownIt(), { previewDocument: uri => uri === env.currentDocument ? doc : {} });

    it('retains the exact animated SVG during syntax errors only for the same open document and fence', () => {
        const md = plugin();
        const first = md.render(fence(pair), env);
        assert.match(first, /animateMotion/);
        const error = md.render(broken, env);
        assert.ok(error.startsWith(first));
        assert.match(error, /last valid C4X diagram/);
        assert.match(error, /role="alert"/);
        assert.doesNotMatch(md.render(broken, { currentDocument: 'file:///b.md' }), /animateMotion/);
        assert.doesNotMatch(md.render(fence(pair.replace('"A"', '"New"')), env), /last valid/);
        md.render('removed', env);
        assert.doesNotMatch(md.render(broken, env), /animateMotion/);
        assert.doesNotMatch(c4xPlugin(new MarkdownIt(), { animatedExport: true }).render(broken, env), /animateMotion/);
    });

    it('invalidates cached playback on workspace, directive or fence changes during errors', () => {
        const md = plugin();
        try {
            for (const invalid of [fence('System(', 'animate=off'), fence('%%{ c4: container, animate: off }%%\nSystem(')]) {
                assert.match(md.render(fence(pair), env), /animateMotion/);
                assert.doesNotMatch(md.render(invalid, env), /animateMotion/);
            }
            md.render(fence(pair), env);
            assert.match(md.render(broken, env), /animateMotion/);
            setConfigurationValueForTests('animation.enabled', false);
            assert.doesNotMatch(md.render(broken, env), /animateMotion/);
            setConfigurationValueForTests('animation.enabled', true);
            assert.doesNotMatch(md.render(broken, env), /animateMotion/);
        } finally {
            setConfigurationValueForTests('animation.enabled', undefined);
        }
    });

    it('honours fence over diagram over workspace and scales only automatic separations', () => {
        const md = plugin();
        try {
            setConfigurationValueForTests('animation.enabled', false);
            assert.doesNotMatch(md.render(fence(pair), env), /animateMotion/);
            assert.match(md.render(fence(sequence), env), /animateMotion/);
            assert.doesNotMatch(md.render(fence(sequence, 'animate=off'), env), /animateMotion/);
            assert.match(md.render(fence(sequence.replace('animate: on', 'animate: off'), 'animate=on'), env), /animateMotion/);
            for (const [setting, factor] of [['none', 1], ['auto', 1.2], [2, 2], [-1, 1.2]] as const) {
                setConfigurationValueForTests('animation.spacing', setting);
                const base = resolveLayoutSpacing();
                assert.deepStrictEqual(resolveLayoutSpacing(true), { nodesep: base.nodesep * factor, ranksep: base.ranksep * factor });
            }
        } finally {
            setConfigurationValueForTests('animation.enabled', undefined);
            setConfigurationValueForTests('animation.spacing', undefined);
        }
    });
});
