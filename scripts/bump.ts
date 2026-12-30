// Sets the next release version in package.json and both plugin manifests,
// which test/versions.test.ts keeps equal. .github/workflows/release-pr.yml runs it.
// Usage: node scripts/bump.ts <x.y.z>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareVersions } from './release-plan.ts';

const root = join(import.meta.dirname, '..');
const files = [
	'package.json',
	'plugins/line-mcp-server/.codex-plugin/plugin.json',
	'plugins/line-mcp-server/.claude-plugin/plugin.json'
].map((file) => join(root, file));
// The top-level "version" field. Replacing only its value keeps the rest of
// each file, including prettier's formatting, byte for byte.
const field = /^\t"version": "([^"]*)"/m;

/** Writes the version `next` into every manifest; returns `old -> new`. */
function bump(next = ''): string {
	const manifests = files.map((file) => ({ file, text: readFileSync(file, 'utf-8') }));
	const current = field.exec(manifests[0]?.text ?? '')?.[1] ?? '';
	if (compareVersions(next, current) <= 0) {
		throw new Error(`${next} is not greater than ${current}`);
	}
	for (const { file, text } of manifests) {
		if (!field.test(text)) throw new Error(`${file} has no top-level "version"`);
	}
	for (const { file, text } of manifests) {
		writeFileSync(file, text.replace(field, `\t"version": "${next}"`));
	}
	return `${current} -> ${next}`;
}

try {
	console.log(bump(process.argv[2]));
} catch (error) {
	console.error(`bump: ${error instanceof Error ? error.message : String(error)}`);
	console.error('usage: bump.ts <x.y.z>');
	process.exitCode = 1;
}
