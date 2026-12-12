/**
 * THE APP'S TRIGGERS, AS A TRIGGER SERVICE HOSTS THEM: a function of what the
 * indexer indexes (`source.json`, which build.mjs writes from the deployment),
 * so a service's config names the app's module and its source, and no contract
 * address of its own.
 *
 * build.mjs bundles it into `.generated/triggers.js`, a module that imports
 * nothing (the definitions import types only), so it runs beside the trigger
 * service's packages wherever they are installed: the dev stack's `serve.ts`
 * uses it, and so does a hosted trigger service serving this app among others
 * (jolly-roger's README.push-notifications.md, the "In production" paragraph).
 *
 * NONE YET: the reference game notifies of nothing, so the service runs with
 * an empty list over the game's index (`subject.mjs`). A game adds its own
 * here, as jolly-roger's greetings do (`greetingTriggers`, over
 * `#lib/onchain/notifier/greetings.js` there): `events` the Game's logs it
 * decodes (`source.contracts[0].address`), `subscriptions` the kinds a player
 * may register for, each rendered as a push; its toggle is a
 * `createNotifications` of `#lib/push/notifications.js` on the shared
 * registration, composed in the game's half.
 */
import type {TriggerDefinitions} from '@etherfold/platform-nodejs-triggers';

/** What the indexer indexes, as `source.json` says it: the first contract is the Game. */
export type IndexedSource = {
	chainId: string;
	contracts: readonly {address: string}[];
};

export function triggers(source: IndexedSource) {
	void source;
	return {events: {}, subscriptions: {}} satisfies TriggerDefinitions;
}
