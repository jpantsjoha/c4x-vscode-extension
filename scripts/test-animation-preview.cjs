// Run against a built extension, real Markdown renderer and fresh Strict profile.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: pause } = require('node:timers/promises');
const { _electron } = require('playwright');
const { downloadAndUnzipVSCode } = require('@vscode/test-electron');

async function until(read) {
    for (let i = 0; i < 150; i++) {
        const result = await read();
        if (result) return result;
        await pause(150);
    }
    throw new Error('Timed out waiting for ' + read.toString());
}

async function main() {
    const root = path.resolve(__dirname, '..');
    const executablePath = process.env.C4X_PREVIEW_EXECUTABLE || await downloadAndUnzipVSCode({
        version: require('../package.json').c4xToolchain.vscode,
        cachePath: process.env.C4X_VSCODE_TEST_CACHE || path.join(root, '.vscode-test'),
    });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'c4x-motion-'));
    const file = path.join(dir, 'example.md');
    const receipt = path.join(dir, 'bridge.json');
    let app;
    try {
        fs.writeFileSync(file, ['```c4x', 'graph LR', 'System(a, "A")', 'System(b, "B")', 'a --> b', '', '```'].join('\n'));
        app = await _electron.launch({
            executablePath,
            args: ['--skip-welcome', '--skip-release-notes', '--disable-extensions',
                '--user-data-dir=' + path.join(dir, 'user'), '--extensions-dir=' + path.join(dir, 'extensions'),
                '--extensionDevelopmentPath=' + root, '--extensionDevelopmentPath=' + path.join(root, 'test/vsix-uat/host')],
            env: { ...process.env, C4X_UAT_BRIDGE_FILE: receipt },
        });
        const win = await app.firstWindow();
        await until(() => fs.existsSync(receipt));
        const { port, token } = JSON.parse(fs.readFileSync(receipt, 'utf8'));
        async function request(endpoint, body = {}) {
            const response = await fetch('http://127.0.0.1:' + port + '/' + endpoint, {
                method: 'POST', headers: { 'content-type': 'application/json', 'x-c4x-uat-token': token },
                body: JSON.stringify(body), signal: AbortSignal.timeout(15000),
            });
            const reply = await response.json();
            assert.ok(reply.ok, reply.error);
            return reply.value;
        }
        await request('open', { file });
        await request('exec', { command: 'markdown.showPreviewToSide' });
        const frame = await until(async () => {
            for (const f of win.frames()) {
                if (await f.locator('.c4x-diagram animateMotion').count().catch(() => 0)) return f;
            }
        });
        const svg = frame.locator('.c4x-diagram svg').first();
        const motion = await svg.evaluate(async el => {
            const circle = el.querySelector('animateMotion').parentElement;
            const x = [];
            for (let i = 0; i < 15; i++) {
                await new Promise(resolve => setTimeout(resolve, 100));
                x.push(circle.getBoundingClientRect().x);
            }
            return Math.max(...x) - Math.min(...x);
        });
        assert.ok(motion > 2, 'token must move');
        const clock = () => svg.evaluate(el => el.getCurrentTime());
        const before = await clock();
        assert.ok((await request('insert', { file, line: 5, text: 'System(' })).applied);
        await frame.locator('.c4x-error').waitFor({ timeout: 8000 });
        const during = await clock();
        assert.ok((await request('insert', { file, line: 5, text: '%% ' })).applied);
        await frame.locator('.c4x-error').waitFor({ state: 'detached', timeout: 8000 });
        const after = await clock();
        await request('save', { file });
        console.log({ version: (await request('state')).vscodeVersion, motion, before, during, after });
        assert.ok(before < during && during < after, 'SVG clock reset');
        if (process.argv.includes('--perf')) {
            const large = fs.readFileSync(path.join(root, 'samples/animation/large.c4x'), 'utf8');
            assert.ok((await request('insert', { file, line: 0, text: '```c4x\n' + large + '\n```\n' })).applied);
            await request('save', { file });
            await until(async () => await svg.locator('.edge').count() === 150);
            const sample = await svg.evaluate(async el => {
                const next = () => new Promise(resolve => requestAnimationFrame(resolve));
                const times = [];
                for (let i = 0; i <= 120; i++) times.push(await next());
                const ms = times.slice(1).map((v, i) => v - times[i]).sort((a, b) => a - b);
                const active = [...el.querySelectorAll('.c4x-token')].filter(t => getComputedStyle(t).opacity === '1');
                return { fps: 120000 / (times[120] - times[0]), p95: ms[113], active: active.length };
            });
            console.log('Strict preview', sample);
            assert.equal(sample.active, 10);
            assert.ok(sample.fps >= 50);
        }
    } finally {
        if (app) await app.close();
        fs.rmSync(dir, { recursive: true, force: true });
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
