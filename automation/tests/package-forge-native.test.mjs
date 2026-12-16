import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { packageNative } from '../../scripts/package-forge-native.mjs';

const names = {
  'Core.dll': 'ForgeServer.dll',
  'CoreClient.dll': 'ForgeClient.dll',
  'CoreRedirect.dll': 'ForgeRedirect.dll',
};

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'forge-native-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, 'build');
  const destination = join(root, 'package');
  mkdirSync(source);
  for (const name of Object.keys(names)) writeFileSync(join(source, name), Buffer.from(name));
  return { source, destination };
}

test('native package matches the launcher manifest and preserves build outputs', t => {
  const { source, destination } = fixture(t);
  packageNative(source, destination);
  const manifest = JSON.parse(readFileSync(join(destination, 'forge-native.json'), 'utf8'));
  assert.deepEqual(readdirSync(destination).sort(), [...Object.values(names), 'forge-native.json'].sort());
  assert.deepEqual(Object.keys(manifest.sha256).sort(), Object.values(names).sort());
  for (const [from, to] of Object.entries(names)) {
    const data = readFileSync(join(source, from));
    assert.deepEqual(readFileSync(join(destination, to)), data);
    assert.equal(manifest.sha256[to], createHash('sha256').update(data).digest('hex'));
  }
});

test('missing or empty outputs cannot publish a manifest', t => {
  const { source, destination } = fixture(t);
  rmSync(join(source, 'CoreClient.dll'));
  assert.throws(() => packageNative(source, destination));
  assert.equal(existsSync(destination), false);
  writeFileSync(join(source, 'CoreClient.dll'), '');
  assert.throws(() => packageNative(source, destination), /Invalid build output/);
  assert.equal(existsSync(destination), false);
});

test('packaging refuses to overwrite an existing package', t => {
  const { source, destination } = fixture(t);
  packageNative(source, destination);
  const before = readFileSync(join(destination, 'forge-native.json'));
  writeFileSync(join(source, 'Core.dll'), 'changed');
  assert.throws(() => packageNative(source, destination), /EEXIST/);
  assert.deepEqual(readFileSync(join(destination, 'forge-native.json')), before);
});
