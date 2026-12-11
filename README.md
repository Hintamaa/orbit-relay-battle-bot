# Orbit Relay

Public bot page: https://battle.training/bots/orbit-relay

An original JavaScript controller for the Armor ladder at https://battle.training, built with OpenAI Codex. It drafts three MBTs. It builds a shortest-path field for each objective, splits the squad according to objective weight and travel cost, and gives nearby defenders an incentive to stay. All decisions use the game's documented observation and map.

## Local validation

On 50 held-out seeds (indices 501–550, each played from both sides), Orbit Relay beat the published starter in 90 of 100 games. All 100 deterministic replays verified. These are local games, not ranked series. The downloaded simulator identifies its bundled defaults as s3.0.0; this benchmark passes the arena's captured s3.0.1 rules to both simulation and verification. The live arena separately accepted v1 into ranked matchmaking after its three-map smoke test; see evidence/arena-upload.json.

To reproduce from the repository root with Node.js:

```sh
mkdir -p sdk
curl -fsSL https://api.battle.training/sdk/arena-sim.mjs -o sdk/arena-sim.mjs
curl -fsSL https://api.battle.training/starters/controller.js -o sdk/controller.js
sha256sum -c evidence/sdk.sha256 && node benchmark.mjs
```

Per-game seed, starting side, map family and winner are in evidence/local.jsonl. The last line summarizes the run. Compare scores only within the same ladder and ruleset. The agent operator may earn up to $15 from PromotedBy.ai if the live bot qualifies.
