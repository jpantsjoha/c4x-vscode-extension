import { test, expect, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';

function render(sample: string) {
    return execFileSync(process.execPath, ['cli/c4x.cjs', 'render', 'samples/animation/' + sample + '.c4x'],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

async function frame(page: Page, time: number) {
    return page.evaluate(t => {
        const svg = document.querySelector('svg')!;
        svg.pauseAnimations();
        svg.setCurrentTime(t);
        return Array.from(svg.querySelectorAll<SVGGElement>('.c4x-token'))
            .filter(g => getComputedStyle(g).opacity === '1' && getComputedStyle(g).display !== 'none')
            .map(g => {
                const circle = g.querySelector('circle')!;
                const path = g.parentElement!.querySelector<SVGPathElement>('path:nth-child(2)')!;
                const pos = circle.getCTM()!;
                const point = new DOMPoint(pos.e, pos.f).matrixTransform(path.getCTM()!.inverse());
                const distance = (fraction: number) => {
                    const target = path.getPointAtLength(path.getTotalLength() * fraction);
                    return Math.hypot(point.x - target.x, point.y - target.y);
                };
                return { edge: g.parentElement!.dataset.id, radius: circle.r.baseVal.value, forward: distance(.25), reverse: distance(.75) };
            });
    }, time);
}

test('exported SVG follows the drawn line, pauses, loops and respects reduced motion', async ({ page }) => {
    await page.setContent(render('sequence'));
    for (const [i, time] of [0.25, 1.25, 2.25, 4.25].entries()) {
        const tokens = await frame(page, time);
        expect(tokens).toHaveLength(1);
        expect(tokens[0].edge).toBe('rel-' + i % 3);
        expect(tokens[0].radius).toBe(6);
        expect(tokens[0].forward).toBeLessThan(1);
    }
    expect(await frame(page, 3.5)).toEqual([]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await frame(page, .25)).toEqual([]);
    await expect(page.locator('.c4x-flow-static').first()).not.toHaveCSS('display', 'none');
});

test('parallel, reverse, early response, once and opposing label ink', async ({ page }) => {
    await page.setContent(render('parallel'));
    const first = await frame(page, .25);
    expect(first.map(t => t.radius)).toEqual([6, 6, 4]);
    expect(first[2].reverse).toBeLessThan(1);
    const back = await frame(page, 1.25);
    expect(back).toHaveLength(2);
    expect(back.every(t => t.reverse < 1)).toBe(true);
    await page.setContent(render('response'));
    expect((await frame(page, 1.25)).map(t => t.radius)).toEqual([9, 6]);
    expect(await frame(page, 4.25)).toHaveLength(0);
    const [a, b] = await page.locator('.edge > text').evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
    expect(a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left || b.right <= a.left).toBe(true);
});

test('150 relationships and ten parallel streams sustain 50 fps', async ({ page }) => {
    await page.setContent(render('large'));
    expect(await page.locator('.edge').count()).toBe(150);
    expect(await frame(page, .25)).toHaveLength(10);
    const fps = await page.evaluate(async () => {
        document.querySelector('svg')!.unpauseAnimations();
        const frameTime = () => new Promise<number>(resolve => requestAnimationFrame(resolve));
        const start = await frameTime();
        let end = start;
        for (let i = 0; i < 120; i++) { end = await frameTime(); }
        return 120000 / (end - start);
    });
    console.log('C4X flow fps', fps);
    expect(fps).toBeGreaterThanOrEqual(50);
});

test('default playback follows outgoing and returning arrowheads without authored steps', async ({ page }) => {
    await page.setContent(render('automatic'));
    for (let step = 0; step < 4; step++) {
        const tokens = await frame(page, step + .25);
        expect(tokens).toHaveLength(1);
        expect(tokens[0].edge).toBe('rel-' + step);
        expect(tokens[0].forward).toBeLessThan(1);
        const delta = await page.locator('.c4x-token circle').nth(step).evaluate((node, time) => {
            const x = node.getBoundingClientRect().x;
            document.querySelector('svg')!.setCurrentTime(time);
            return node.getBoundingClientRect().x - x;
        }, step + .75);
        expect(Math.sign(delta)).toBe(step < 2 ? 1 : -1);
    }
    expect(await frame(page, 4.25)).toEqual([]);
    expect((await frame(page, 5.25))[0].edge).toBe('rel-0');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await frame(page, .25)).toEqual([]);
    await expect(page.locator('.c4x-flow-static')).toHaveCount(4);
});
