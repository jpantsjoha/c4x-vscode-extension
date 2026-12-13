// Developer spike. Input must be a trusted, locally rendered C4X SVG.
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');

async function film(input, output, seconds = 4) {
    if (!output || !(seconds > 0 && seconds <= 60)) throw Error('film-flow.cjs input.svg output-prefix [seconds 1..60]');
    // Always pass local absolute filenames, including for a prefix starting with a dash.
    output = resolve(output);
    const svg = readFileSync(input, 'utf8');
    const browser = await chromium.launch({ channel: 'chrome' });
    const dir = mkdtempSync(join(tmpdir(), 'c4x-film-'));
    try {
        const page = await browser.newPage({ viewport: { width: 960, height: 540 }, offline: true, javaScriptEnabled: false });
        await page.setContent('<style>body{margin:0}svg{width:100vw;height:100vh}</style>' + svg);
        await page.evaluate(() => document.querySelector('svg').pauseAnimations());
        for (let i = 0; i < seconds * 12; i++) {
            await page.evaluate(t => document.querySelector('svg').setCurrentTime(t), i / 12);
            await page.screenshot({ path: join(dir, i + '.png') });
        }
        const encode = (...args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-n', '-framerate', '12', '-i', join(dir, '%d.png'), ...args]);
        encode('-vf', 'split[a][b];[a]palettegen[p];[b][p]paletteuse', output + '.gif');
        encode('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output + '.mp4');
    } finally {
        await browser.close();
        rmSync(dir, { recursive: true, force: true });
    }
}
film(...process.argv.slice(2)).catch(error => { console.error(error); process.exitCode = 1; });
