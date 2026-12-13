import {test, expect, describe} from '../fixtures/test';
import type {Page} from '@playwright/test';
import {submissionStep} from '../fixtures/game';

/**
 * AN ACCOUNT WITH NO WALLET PAYS THROUGH THE FAUCET (conquest-tree FA1). Found
 * on conquest's demo: an email account, in a browser with no wallet, on a
 * chain with a faucet, was told "No way to pay from this browser" when buying
 * its stake (an avatar there) and "Connect a wallet to create a table" on
 * /lobby/. The faucet now funds this browser's key, which buys for the account
 * and creates the table itself.
 *
 * `with/services`' own, where the wallet host is: its accounts (the standard
 * hardhat phrase) sign in with no wallet, so `accountExecutor` cannot send.
 * Indices 7 and 8, which no other suite signs in with: each one's key starts
 * empty and unregistered.
 */

const MNEMONIC = 'test test test test test test test test test test test junk';
const FAUCET_URL = process.env.E2E_FAUCET_URL;

async function readStore(page: Page, name: string) {
	return page.evaluate((storeName) => {
		let value: any;
		(globalThis as any).context[storeName].subscribe((v: any) => (value = v))();
		return value;
	}, name);
}

/** Sign in through the wallet host's popup, as services.e2e.ts does. */
async function signInByMnemonic(page: Page, index: number): Promise<void> {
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
	await popup.locator(`#account-${index}`).click();
	await popup.locator('#permission-allow').click({timeout: 15_000});
	await expect.poll(() => popup.isClosed(), {timeout: 20_000}).toBe(true);
	await expect
		.poll(async () => (await readStore(page, 'connection'))?.step, {
			timeout: 30_000,
		})
		.toBe('SignedIn');
	await expect
		.poll(async () => (await readStore(page, 'accountExecutor'))?.status, {
			message: 'a wallet-host account cannot send',
			timeout: 30_000,
		})
		.toBe('cannot-send');
}

function countFaucetClaims(page: Page): string[] {
	const claims: string[] = [];
	page.on('request', (request) => {
		if (FAUCET_URL && request.url().startsWith(FAUCET_URL)) {
			claims.push(request.url());
		}
	});
	return claims;
}

describe('An account with no wallet, on a chain with a faucet', () => {
	test.skip(!FAUCET_URL, 'no faucet: run through scripts/run-e2e-tests.sh');

	test('stakes through the faucet: this browser’s key pays, and is authorised', async ({
		page,
	}) => {
		test.setTimeout(5 * 60_000);
		const claims = countFaucetClaims(page);
		await page.goto('/play');
		await expect(page.locator('canvas')).toBeVisible({timeout: 30_000});
		await signInByMnemonic(page, 7);

		await page.getByTestId('acquire-stake').click({timeout: 60_000});
		await expect(page.getByTestId('acquire-payment-methods')).toBeVisible({
			timeout: 30_000,
		});
		await expect(page.getByTestId('acquire-pay-with-account')).toBeDisabled();
		await page.getByTestId('acquire-pay-with-faucet').click();
		// The credential was minted at sign-in: nothing to sign, then the faucet.
		await page.getByRole('button', {name: /^buy$/i}).click({timeout: 30_000});
		expect(claims, 'no claim before the click that asks for one').toEqual([]);
		await page.getByTestId('acquire-get-funds').click({timeout: 30_000});

		await expect
			.poll(async () => (await submissionStep(page)).reserve ?? '0', {
				message: 'the stake should be acquired, for the account',
				timeout: 120_000,
			})
			.not.toBe('0');
		await expect
			.poll(async () => (await readStore(page, 'delegation'))?.allowed, {
				message: 'the key should have registered itself',
				timeout: 60_000,
			})
			.toBe(true);
		expect(claims).toHaveLength(1);
	});

	test('creates a table from this browser’s key, funded by the faucet, and is its creator', async ({
		page,
	}) => {
		test.setTimeout(5 * 60_000);
		const claims = countFaucetClaims(page);
		await page.goto('/lobby');
		await signInByMnemonic(page, 8);

		await page.getByTestId('table-seats-2').click();
		await page.getByTestId('table-create').click();
		await expect(page.getByTestId('table-funding')).toBeVisible({
			timeout: 30_000,
		});
		expect(claims, 'no claim before the click that asks for one').toEqual([]);
		await page.getByTestId('table-get-funds').click();

		await expect(page).toHaveURL(/[?&]game=0x[0-9a-fA-F]{40}/, {
			timeout: 120_000,
		});
		expect(claims).toHaveLength(1);
		await expect(page.getByText(/Created by you/)).toBeVisible({
			timeout: 60_000,
		});
	});
});
