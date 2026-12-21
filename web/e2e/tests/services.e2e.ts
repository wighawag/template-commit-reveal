import {
	test,
	expect,
	describe,
	chooseTheWorld,
	expectTheOfflineWorldUp,
} from '../fixtures/test';
import type {Page} from '@playwright/test';
import {getConversationID} from '@missiv/common';
import {MESSAGING_NAMESPACE} from '#app-specific/e2e';

/**
 * TEMPLATE-COMMIT-REVEAL'S `with/services`, through the game: what jolly-roger's
 * `hosted-signin.e2e.ts`, `push-home-screen.e2e.ts` and
 * `offline-demo-messaging.e2e.ts` pin through its greetings demo, which this
 * repo omits (`.offshoot-omissions`, its `with/services` section). The
 * services are jolly-roger's (`#lib/context/services.js`), composed beside the
 * game's half, so what is asked here is that a game carries them: a hosted
 * sign-in reaching messaging with no wallet, the iPhone's Home Screen hint on
 * the messages pane's switch, and the offline world (the reference game in the
 * tab) building no messaging or notifications of its own beside the app's.
 *
 * No account of the burner's pool is claimed: the hosted accounts are the
 * wallet host's (the standard hardhat phrase), and nothing here sends a
 * transaction.
 */

const MNEMONIC = 'test test test test test test test test test test test junk';
const PUSH_SERVER = process.env.E2E_PUSH_SERVER;
const MESSAGING = !!process.env.E2E_MISSIV;

async function readStore(page: Page, name: string) {
	return page.evaluate((storeName) => {
		let value: any;
		(globalThis as any).context[storeName].subscribe((v: any) => (value = v))();
		return value;
	}, name);
}

/** Sign in through the wallet host's popup, as jolly-roger's hosted-signin.e2e.ts does. */
async function signInByMnemonic(
	page: Page,
	options: {index: number; permission: 'grant' | 'deny'},
): Promise<void> {
	await expect
		.poll(
			async () =>
				page.evaluate(() => !!(globalThis as any).context?.connection),
			{timeout: 30_000},
		)
		.toBe(true);
	const popupOpening = page.waitForEvent('popup');
	await page.evaluate((mnemonic) => {
		(globalThis as any).context.connection
			.connect({type: 'mnemonic', mnemonic, index: undefined})
			.catch(() => {});
	}, MNEMONIC);
	const popup = await popupOpening;
	await popup.locator(`#account-${options.index}`).click();
	await popup
		.locator(
			options.permission === 'grant' ? '#permission-allow' : '#permission-deny',
		)
		.click({timeout: 15_000});
	await expect.poll(() => popup.isClosed(), {timeout: 20_000}).toBe(true);
	await expect
		.poll(async () => (await readStore(page, 'connection'))?.step, {
			timeout: 30_000,
		})
		.toBe('SignedIn');
}

/** Open the messages panel and register with missiv, with no wallet to ask. */
async function joinTheRoom(page: Page) {
	await page.getByTestId('messaging-launcher').click();
	const panel = page.getByTestId('messaging-panel');
	await expect(panel).toBeVisible();
	await panel.getByTestId('messaging-tab-room').click();
	const register = panel.getByTestId('messaging-register');
	await expect(register.or(panel.getByTestId('room-composer'))).toBeVisible({
		timeout: 30_000,
	});
	if (await register.isVisible()) await register.click();
	await expect(panel).toHaveAttribute('data-status', 'registered', {
		timeout: 30_000,
	});
	return panel;
}

describe('Hosted sign-in on the game', () => {
	test.skip(!MESSAGING, 'the run did not start missiv');

	// The account's publication signature comes with the sign-in, so missiv
	// takes the account with no wallet to ask: the panel registers at once.
	test('signs in as the chosen account, which joins the room with no wallet', async ({
		page,
	}) => {
		test.setTimeout(120_000);
		await page.goto('/play');
		await expect(page.locator('canvas')).toBeVisible({timeout: 30_000});
		await signInByMnemonic(page, {index: 3, permission: 'grant'});
		expect(String(await readStore(page, 'account')).toLowerCase()).toBe(
			'0x90f79bf6eb2c4f870365e785982e1f101e93b906',
		);

		const panel = await joinTheRoom(page);
		await expect(panel.getByTestId('room-composer')).toBeVisible();
	});

	// The game declares its delegation permission optional, as jolly-roger's
	// demo does: a refusal leaves the game browsable.
	test('a denied permission still signs in', async ({page}) => {
		await page.goto('/play');
		await expect(page.locator('canvas')).toBeVisible({timeout: 30_000});
		await signInByMnemonic(page, {index: 4, permission: 'deny'});
		expect(String(await readStore(page, 'account')).toLowerCase()).toBe(
			'0x15d34aaf54267db7d7c367839aaf71a00a2c6a65',
		);
	});
});

// demo-fixes DF9: iOS gives push to a web app only once it is on the Home
// Screen, so a Safari tab has no PushManager. The messages pane's switch says
// how, as jolly-roger's greetings line does; the registration is the services'
// (`homeScreenHint`), so a game carries it.
describe('Direct messages in an iPhone tab', () => {
	test.skip(!PUSH_SERVER || !MESSAGING, 'the run did not start the notifier');
	test.use({
		userAgent:
			'Mozilla/5.0 (iPhone; CPU iPhone OS 18_3_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1',
	});

	test('the switch says how: Share, then Add to Home Screen', async ({
		page,
	}) => {
		test.setTimeout(120_000);
		// as in an iOS tab: no PushManager
		await page.addInitScript(() => {
			delete (window as {PushManager?: unknown}).PushManager;
		});
		await page.goto('/play');
		await expect(page.locator('canvas')).toBeVisible({timeout: 30_000});
		// the pane shows its switch to a registered account
		await signInByMnemonic(page, {index: 5, permission: 'grant'});
		const panel = await joinTheRoom(page);
		await panel.getByTestId('messaging-tab-direct').click();
		const box = panel.getByTestId('direct-notifications');
		await expect(box).toHaveAttribute('data-status', 'unsupported', {
			timeout: 30_000,
		});
		await expect(box).toContainText(/tap\s+Share, then Add to Home Screen/);
		await expect(panel.getByTestId('direct-notifications-switch')).toHaveCount(
			0,
		);
	});
});

/** Boot the reference game's offline world, as `offline.e2e.ts` does. */
async function bootTheWorld(page: Page) {
	await page.goto('/offline/');
	await expect(page.getByText('How many at the table?')).toBeVisible({
		timeout: 60_000,
	});
	await chooseTheWorld(page);
	await page.getByTestId('sit-down').click();
	// The route's handle, not the world's bar: a game may declare no chrome on
	// that surface (`OFFLINE_CHROME`).
	await expectTheOfflineWorldUp(page);
}

// DF19a: the world's context is for the account the tab generated, which has
// nothing to be notified of and no one to message: it builds neither. Read from
// the world's context itself (`globalThis.offlineWorld`).
describe('The offline world - no notifications or messaging of its own', () => {
	test.skip(!MESSAGING, 'the run did not start missiv');

	test('the world builds neither', async ({page}) => {
		test.setTimeout(240_000);
		await bootTheWorld(page);
		const statuses = await page.evaluate(() => {
			const read = (store: any) => {
				let value: any;
				store.subscribe((v: any) => (value = v))();
				return value?.status;
			};
			const context = (globalThis as any).offlineWorld.context;
			return {
				pushRegistration: read(context.pushRegistration),
				messaging: read(context.messaging),
			};
		});
		expect(statuses).toEqual({
			pushRegistration: 'not-configured',
			messaging: 'not-configured',
		});
	});

	// DF12: a world's own messaging listened to the app's notification clicks,
	// so each click on a direct message's push gave two notices.
	test("a direct message's push clicked in the world is said once", async ({
		page,
	}) => {
		test.setTimeout(240_000);
		await bootTheWorld(page);
		const recipient = '0x00000000000000000000000000000000000a0a0a';
		const sender = '0x00000000000000000000000000000000000d0d0d';
		const handoff = {
			missiv: {
				type: 'message',
				namespace: MESSAGING_NAMESPACE,
				// missiv 0.10 (ADR-0008): `<greater>,<lesser>`, the members lowercased
				conversationID: getConversationID(recipient, sender),
				recipient,
			},
		};
		await page.evaluate(
			(hash) => (location.hash = hash),
			`#push-handoff=${Buffer.from(JSON.stringify(handoff)).toString('base64url')}`,
		);
		const notices = page.getByText(/: from 0x0000\.\.\.0d0d$/);
		await expect(notices.first()).toBeVisible({timeout: 30_000});
		// the app waits for an account to come back (5 s) before deciding
		await page.waitForTimeout(7_000);
		await expect(notices).toHaveCount(1);
	});
});
