import * as assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { CancellationToken } from 'vscode';
import { clients, answer, completeCli, discoverClients, invocation } from '../../ai/providers/installedCli';

const token = { isCancellationRequested: false, onCancellationRequested: () => ({ dispose() {} }) } as CancellationToken;

describe('installed CLI transport', () => {
    for (const client of clients) {
        it(client.id + ' sends source only on stdin', () => {
            const {args, input} = invocation(client.id, 'sensitive source');
            assert.ok(input.includes('sensitive source'));
            assert.ok(!args.join(' ').includes('sensitive source'));
            if (client.model.includes('medium')) { assert.match(args.join(' '), /medium/); }
        });
    }
    it('decodes success envelopes and rejects provider diagnostics', () => {
        assert.equal(answer('codex', ' text '), 'text');
        assert.equal(answer('kimi', ' text '), 'text');
        assert.equal(answer('gemini', '{"response":"text"}'), 'text');
        assert.equal(answer('claude', '{"result":"text"}'), 'text');
        assert.equal(answer('agy', '{}\n{"event":"result","result":{"status":"SUCCESS","response":"text"}}\n'), 'text');
        for (const id of ['gemini','claude','agy'] as const) {
            assert.throws(() => answer(id, '{"is_error":true,"result":"secret","response":"secret"}'), /Unexpected CLI response/);
            assert.throws(() => answer(id, 'secret'), /Unexpected CLI response/);
        }
    });
    it('cancels before spawn', async () => {
        await assert.rejects(completeCli({...clients[0], executable: '/missing'}, '', {...token, isCancellationRequested:true}), /Cancelled/);
    });

    if (process.platform === 'win32') { return; }
    let dir: string;
    beforeEach(async () => { dir = await fs.mkdtemp(join(tmpdir(), 'test-c4x-cli-')); });
    afterEach(async () => { await fs.rm(dir, { recursive: true, force: true }); });
    async function fake(code: string) {
        const executable = join(dir, 'codex');
        await fs.writeFile(executable, '#!' + process.execPath + '\n' + code, {mode:0o700});
        return {...clients[0], executable};
    }
    it('excludes project executables, symlinks and relative paths', async () => {
        const client = await fake('');
        const bin = join(dir, 'bin');
        await fs.mkdir(bin);
        await fs.symlink(client.executable, join(bin,'claude'));
        assert.deepEqual(await discoverClients([dir], [dir, bin, '.']), []);
        assert.deepEqual(await discoverClients([], [dir]), [{...client, executable: await fs.realpath(client.executable)}]);
    });
    it('isolates the subprocess and cleans up its directory', async () => {
        const client = await fake("process.stdin.resume();process.stdin.on('end',()=>console.log(JSON.stringify([process.cwd(),process.env.npm_lifecycle_event,process.env.C4X_TEST_SECRET])))");
        const prior = process.env.C4X_TEST_SECRET;
        try {
            process.env.C4X_TEST_SECRET = 'test';
            const [path, npm, secret] = JSON.parse(await completeCli(client, 'input', token));
            assert.equal(npm, null);
            assert.equal(secret, null);
            assert.notEqual(path, process.cwd());
            await assert.rejects(fs.stat(path), /ENOENT/);
        } finally {
            if (prior === undefined) { delete process.env.C4X_TEST_SECRET; } else { process.env.C4X_TEST_SECRET = prior; }
        }
    });
    it('bounds time and output and hides failures', async () => {
        await assert.rejects(completeCli(await fake('setInterval(()=>{},1000)'), '', token, 50), /timed out/);
        await assert.rejects(completeCli(await fake('process.stdout.write("x".repeat(2200000))'), '', token), /too large/);
        await assert.rejects(completeCli(await fake('console.error("secret");process.exit(2)'), '', token), /^Error: Codex failed\.[^]*terminal\.$/);
    });
});
