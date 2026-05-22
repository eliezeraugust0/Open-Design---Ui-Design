#!/usr/bin/env node
/**
 * Writes the assembled app's package.json by reading the tarballs in the
 * given directory and building file: dependencies for each internal package.
 *
 * Usage: node write-assembled-package-json.mjs <tarballs-dir> <output-package-json>
 */
import fs from 'fs';
import path from 'path';

const [,, tarballsDir, outputPath] = process.argv;
if (!tarballsDir || !outputPath) {
  console.error('Usage: write-assembled-package-json.mjs <tarballs-dir> <output-path>');
  process.exit(1);
}

const files = fs.readdirSync(tarballsDir).filter(f => f.endsWith('.tgz'));
const dependencies = {};

for (const file of files) {
  // Tarball names from pnpm pack look like:
  //   open-design-contracts-0.7.0.tgz  ->  @open-design/contracts
  // The pnpm scope prefix is stripped; reconstruct it.
  const match = file.match(/^open-design-(.+?)-\d+\.\d+\.\d+(?:-.+)?\.tgz$/);
  if (!match) {
    console.warn('Skipping unrecognised tarball:', file);
    continue;
  }
  const shortName = match[1]; // e.g. "contracts", "sidecar-proto"
  const pkgName = `@open-design/${shortName}`;
  dependencies[pkgName] = `file:${path.resolve(tarballsDir, file)}`;
}

const pkg = {
  name: 'open-design-packaged',
  version: '0.7.0',
  private: true,
  main: 'main.cjs',
  dependencies,
};

const outDir = path.dirname(outputPath);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(pkg, null, 2) + '\n');
console.log(`Wrote ${outputPath} with ${Object.keys(dependencies).length} dependencies.`);
