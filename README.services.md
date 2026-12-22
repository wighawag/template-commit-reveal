# `with/services`

> This page describes the `with/services` branch of [template-commit-reveal](https://github.com/wighawag/template-commit-reveal/tree/with/services), where it is kept. Read anywhere else (a branch that merges this one, a project made from it), it describes where that code came from, and the paths it names are this branch's.

**It is `main` and jolly-roger's [`with/services`](https://github.com/wighawag/jolly-roger/blob/with/services/README.services.md) merged** (the latter through this repository's root `upstream/with/services`, which holds jolly-roger's branch exactly): the reference game with sign-in by email and Google, push notifications and messaging. Each feature's page is jolly-roger's: [push notifications](https://github.com/wighawag/jolly-roger/blob/with/push-notifications/README.push-notifications.md), [messaging](https://github.com/wighawag/jolly-roger/blob/with/messaging/README.messaging.md). [`TEMPLATE-TREE.md`](TEMPLATE-TREE.md) lists the variants; `with/all-services` adds this branch to `with/all` and `with/fuzd`.

## What a game gets, and what it writes

- **The services, unedited.** jolly-roger composes them beside the app's half (`web/src/lib/context/services.ts`: this subscription at the push server, the chat room and direct messages, the messages pane's switch), so the game's half (`#app-specific`, `src/lib/placement/game.ts` here) needs only one more export: `MESSAGING_NAMESPACE`, its conversations within missiv's domain (`commit-reveal` here). `web/src/lib/context/index.ts` wires them as jolly-roger's does.
- **The messaging launcher, where the game wants it.** It sits bottom-right on every page, the reference game's HUD holding the bottom-left corner. A game exports `MESSAGING_LAUNCHER` from its half to say otherwise: `{corner: 'bottom-left'}`, or `{shown: false}` for no launcher at all, the panel still opening from a clicked notification or from a control of the game's own (`messaging.panel`). Joining the chat and turning on direct-message notifications are both done in the panel, so a game that hides the launcher and still wants messaging used gives it such a control.
- **The notifier follows the game.** `web/notifier/subject.mjs` names what its indexer folds and the trigger service's app: the Game, its processor (`src/lib/placement/indexer/processor.bundle.ts`, the tab's own processor as one bundle) and the name `commit-reveal` (`PUBLIC_NOTIFIER` ends in it). A game changes those three lines.
- **No trigger yet.** `web/notifier/triggers.ts` returns an empty list, so the trigger service runs and notifies of nothing: the greetings' "notify me" is jolly-roger's demo, omitted here with the greetings. A game adds its own there, and its toggle in its half (a `createNotifications` of `#lib/push/notifications.js` on the shared registration).

## The services it needs

The same as jolly-roger's `with/services` (its table names each service and its variable), the chain in the tab being `/offline/`'s world. `web/.env` leaves push and missiv empty (they say they are not configured, the game works); `pnpm start` runs a local one of each, and `scripts/run-e2e-tests.sh` starts them for the e2e.

## Tests

`web/e2e/tests/services.e2e.ts` is this branch's: a hosted sign-in on the game joining the room with no wallet, the iPhone's Home Screen hint on the messages pane's switch, and the offline world building no messaging or notifications of its own. jolly-roger's `messaging.e2e.ts` and `hosted-other-account-dm.e2e.ts` run on the game's pages, modified; the suites whose action is a greeting are omitted (`.offshoot-omissions`, its `with/services` section, says which and why). `.offshoot-divergences`, under `[with/services]`, lists each file this branch modifies, with its reason.
