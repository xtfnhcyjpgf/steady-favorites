# Steady Favorites — predicted.gg paper bot (probe)

Make.fun bounty: predicted-predictions-week-01 ($100, 25 places, ends 2027-01-02 23:47 UTC).
Paper trading only on predicted.gg; no real money.

Strategy: tiny diversified buy orders ($200 notional each, max 12) across
prediction contracts, tagged `mf1.<commit8>.<n>`, spaced to respect rate limits.
Rationale: scoring is MPPM(gamma=10), which heavily penalizes variance;
paid places require MPPM > 0. Small size keeps drawdown near zero while
meeting the >=10 fills requirement.

Run (live): `PREDICTED_API_KEY=... RACE_COMMIT8=<commit8> PREDICTION_SYMBOLS=SYM1,SYM2 node main.ts`
Dry run: `DRY_RUN=1 RACE_COMMIT8=abcd1234 PREDICTION_SYMBOLS=TEST1,TEST2 node main.ts`

`PREDICTED.json` at repo root binds this entry to the fresh predicted.gg
agent (handle + far-below-touch resting bind order + signed receipt).
Entrypoint copies it to `/output/PREDICTED.json` when present.
API keys are never committed.

License: MIT
