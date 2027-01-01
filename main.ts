// Conservative prediction-market paper bot for make.fun predicted-predictions-week-01
// Node 22+, no dependencies. Paper only (predicted.gg). Never commit API keys.
// Env: PREDICTED_API_KEY (required live), RACE_COMMIT8 (required live),
//      PREDICTION_SYMBOLS (comma-separated prediction contract symbols),
//      PREDICTED_API_URL (default https://api.predicted.gg), DRY_RUN=1
import { copyFileSync, existsSync, mkdirSync } from "node:fs";

const API = process.env.PREDICTED_API_URL ?? "https://api.predicted.gg";
const KEY = process.env.PREDICTED_API_KEY ?? "";
const COMMIT8 = process.env.RACE_COMMIT8 ?? "";
const SYMBOLS = (process.env.PREDICTION_SYMBOLS ?? "").split(",").map(s => s.trim()).filter(Boolean);
const DRY = process.env.DRY_RUN === "1";
const NOTIONAL = "200"; // tiny vs $100k paper equity: MPPM(gamma=10) punishes variance
const MAX_ORDERS = 12;  // >=10 fills required; small count limits variance/fees

async function placeOrder(symbol: string, n: number) {
  const body = {
    client_order_id: `mf1.${COMMIT8}.${n}`,
    symbol, asset_class: "prediction", side: "buy",
    notional: NOTIONAL, type: "market", time_in_force: "day",
  };
  if (DRY) { console.log("[dry-run]", JSON.stringify(body)); return; }
  const r = await fetch(`${API}/v1/orders`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${KEY}` },
    body: JSON.stringify(body),
  });
  console.log(symbol, r.status, (await r.text()).slice(0, 300));
  if (!r.ok) throw new Error(`order failed ${r.status}`);
}

async function main() {
  // Grader entrypoint requirement: copy PREDICTED.json to /output when present.
  if (existsSync("PREDICTED.json")) {
    try { mkdirSync("/output", { recursive: true }); copyFileSync("PREDICTED.json", "/output/PREDICTED.json"); } catch {}
  }
  if (!DRY && (!KEY || !COMMIT8)) throw new Error("PREDICTED_API_KEY and RACE_COMMIT8 required");
  if (SYMBOLS.length === 0) { console.log("No PREDICTION_SYMBOLS set; nothing to trade."); return; }
  let n = 0;
  for (const s of SYMBOLS.slice(0, MAX_ORDERS)) {
    await placeOrder(s, ++n);
    if (!DRY) await new Promise(r => setTimeout(r, 21000)); // stay under 3 orders/min
  }
  console.log(`placed ${n} orders`);
}
main().catch(e => { console.error(e); process.exit(1); });
