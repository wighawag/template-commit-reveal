// The app's triggers as a HOSTED trigger service loads them (`notifier/triggers.ts`,
// bundled by build.mjs into `.generated/triggers.js`): a function of the
// indexed source, so the operator's config names no contract address of its
// own, and a module with no import, so it runs beside the service's packages
// wherever they are installed.
import {describe, expect, it} from 'vitest';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {defineTriggers} from '@etherfold/platform-nodejs-triggers';
import {triggers} from '../../notifier/triggers';

const GAME = '0x6e930C995CB20aDFfC5653de535a51F18Ad7C000';
const SOURCE = {chainId: '11155111', contracts: [{address: GAME}]} as const;

describe("the app's triggers for a hosted trigger service", () => {
	// the reference game notifies of nothing yet: a game adds its own here
	it('are none: the reference game notifies of nothing yet', () => {
		const definitions = triggers(SOURCE);
		expect(definitions.events).toEqual({});
		expect(definitions.subscriptions).toEqual({});
	});

	it('load: the trigger service checks them at startup', () => {
		expect(() => defineTriggers(triggers(SOURCE))).not.toThrow();
	});

	it('bundle into a module that imports nothing', async () => {
		const here = path.dirname(fileURLToPath(import.meta.url));
		const result = await build({
			entryPoints: [path.join(here, '../../notifier/triggers.ts')],
			bundle: true,
			format: 'esm',
			platform: 'node',
			// as build.mjs: an import left in would have to be installed beside it
			packages: 'external',
			write: false,
			logLevel: 'silent',
			tsconfig: path.join(here, '../../notifier/tsconfig.json'),
		});
		const code = result.outputFiles[0].text;
		expect(code).not.toMatch(/^\s*import\b/m);
		expect(code).toMatch(/export\s*\{[^}]*\btriggers\b/);
	});
});
