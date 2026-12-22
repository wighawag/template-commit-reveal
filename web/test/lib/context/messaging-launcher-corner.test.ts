import {describe, it, expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

/**
 * THE LAUNCHER'S CORNER FOR A GAME THAT DECLARES NONE: bottom-right, the
 * game's HUD holding the bottom-left corner. It is this repository's, handed
 * to jolly-roger's `messagingLauncher` in `AcrossPages.svelte`; its own test
 * (`messaging-launcher.test.ts`) takes any corner, so a merge that put
 * jolly-roger's back would pass there. Read from the source for the reason
 * `app-overlays-wiring.test.ts` gives.
 */
describe('the messaging launcher of a game that declares none', () => {
	it('sits bottom-right', () => {
		const source = readFileSync(
			fileURLToPath(
				new URL('../../../src/lib/context/AcrossPages.svelte', import.meta.url),
			),
			'utf-8',
		);
		expect(source).toContain("messagingLauncher('bottom-right')");
	});
});
