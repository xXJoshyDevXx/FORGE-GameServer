import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const components = {
  'Core.dll': 'ForgeServer.dll',
  'CoreClient.dll': 'ForgeClient.dll',
  'CoreRedirect.dll': 'ForgeRedirect.dll',
};

// Package the existing build outputs without changing their project names or
// the launcher's native validation contract.
export function packageNative(source, destination) {
  for (const name of Object.keys(components)) {
    const info = statSync(join(source, name));
    if (!info.isFile() || info.size === 0) throw new Error(`Invalid build output: ${name}`);
  }

  // Never mix a new manifest with files from an older build.
  mkdirSync(destination);
  const sha256 = {};
  for (const [from, to] of Object.entries(components)) {
    const target = join(destination, to);
    copyFileSync(join(source, from), target);
    sha256[to] = createHash('sha256').update(readFileSync(target)).digest('hex');
  }
  const manifest = { sha256 };
  writeFileSync(join(destination, 'forge-native.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  return manifest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [source, destination] = process.argv.slice(2);
  if (!source || !destination || process.argv.length !== 4) {
    throw new Error('Usage: node scripts/package-forge-native.mjs <build-output> <new-package-directory>');
  }
  packageNative(source, destination);
}
