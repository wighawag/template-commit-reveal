# `with/nft-identity-fuzd`

> This page describes the `with/nft-identity-fuzd` branch of [template-commit-reveal](https://github.com/wighawag/template-commit-reveal/tree/with/nft-identity-fuzd), where it is kept. Read anywhere else (a branch that merges this one, a project made from it), it describes where that code came from, and the paths it names are this branch's.

`with/nft-identity` and `with/fuzd`, merged: the branch for a game whose player is a token AND whose reveal is sent by fuzd, the reveal scheduler. It exists because a game grows from exactly one branch of its template, so a game needing both needs a branch that has both, rather than a one-off merge that later fuzd changes would never reach. [`TEMPLATE-TREE.md`](TEMPLATE-TREE.md) lists the variants; [`README.nft-identity.md`](README.nft-identity.md) describes the identity stem.

**Token identity comes from `with/nft-identity`, the reveal scheduler from `with/fuzd`.** The two axes are disjoint at file granularity, and fuzd is generic over the identity (`createFuzdScheduler<TIdentity>`, `scheduledTurn<TIdentity, TAction>`): the reveal it schedules is the adapter's own transaction, which already names the avatar id, and `reveal` is permissionless once the chain of hashes matches, so fuzd's remote account can send it for a token as well as for an account. The signing key fuzd derives its remote account from is the browser key, the one that commits, not the account that owns the avatar.

## Where the two meet

`.offshoot-divergences` lists three files under `[with/nft-identity-fuzd]`. `web/src/lib/placement/context.ts`, the one source file both stems edit, holds both: `with/nft-identity` changes how the provider looks up who plays, `with/fuzd` adds the scheduler beside it. The other two are the fuzd e2e suites, where the stems disagree in meaning rather than in text:

- **What a reveal adds to the board.** `web/e2e/tests/fuzd.e2e.ts` asserted that every cell of a fuzd-revealed turn gained `placementCost` of stake. On `with/nft-identity` a placement costs nothing (custody of the avatar is the stake) and `stakeOnCell` in `web/e2e/fixtures/game.ts` counts CLAIMS instead, so the inherited line asserted `+ 0` against a count that moved by one. It now asserts one new claimant per cell, exactly as `with/nft-identity`'s `game.e2e.ts` does for the browser's own reveal. (At a placement cost of zero that count rises with every placement: see "A known defect" in `README.nft-identity.md`.)
- **When the identity exists.** `fuzd.e2e.ts` and `web/e2e/tests/fuzd-fallback.e2e.ts` read `appFacts` (who plays) BEFORE `commitAScheduledTurn`. An account is known from the start; an avatar exists only once `stake()` has minted it, so the identity read was `undefined` and `turnOnChain` threw. Both now read it after the commit.

## The fuzd suite

It is what proves a commit is scheduled in clear on the local chain and revealed with the page closed, and it is not in `pnpm verify`. Run it by hand, on ports of its own:

```sh
cd web && CI=1 E2E_FUZD_ONLY=1 E2E_RPC_PORT=8745 E2E_PORT=4573 \
  E2E_GATEWAY_PLAIN_PORT=4673 E2E_GATEWAY_SW_PORT=4674 \
  pnpm test:e2e --project fuzd --project fuzd-fallback
```
