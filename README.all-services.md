# `with/all-services`

> This page describes the `with/all-services` branch of [template-commit-reveal](https://github.com/wighawag/template-commit-reveal/tree/with/all-services), where it is kept. Read anywhere else (a branch that merges this one, a project made from it), it describes where that code came from, and the paths it names are this branch's.

`with/all`, `with/fuzd` and `with/services`, merged: the branch for a game that needs every layer of this repository (a pixi renderer, a token identity, reveals sent by fuzd) and jolly-roger's services (hosted sign-in, push notifications, messaging). conquest grows from it. Each stem's page says what it brings: [`README.all.md`](README.all.md), [`README.pixi-js.md`](README.pixi-js.md), [`README.nft-identity.md`](README.nft-identity.md), [`with/fuzd`](https://github.com/wighawag/template-commit-reveal/tree/with/fuzd), [`README.services.md`](README.services.md). [`TEMPLATE-TREE.md`](TEMPLATE-TREE.md) lists the variants.

## Where the stems meet

A combination holds what its stems hold, and only where they meet a file holds both: the dependencies, the env, the dev stack and the e2e script take every stem's, and the reference game's context composes both the avatar identity (with/all) and the fuzd scheduler (with/fuzd), and fuzd's two suites (`fuzd.e2e.ts`, `fuzd-fallback.e2e.ts`) take with/nft-identity-fuzd's adjustment for a player who is an avatar (the identity read after the mint; in `fuzd.e2e.ts` also one claimant per cell). One change is this branch's own: the local fuzd's dev port is 34003 (`dev/ports.env`), with/services' indexer having 34002. `.offshoot-divergences`, under `[with/all-services]`, lists each such file with its reason.

The messaging suite does not run here: the burner derives ten accounts, all claimed by this branch's suites (fuzd's take 7, messaging's on with/services, and 8), so it is omitted (`.offshoot-omissions`), as with/fuzd omits the faucet's. Messaging is with/services' layer, unchanged by the other stems; `services.e2e.ts` and `hosted-other-account-dm.e2e.ts` still drive it here.
