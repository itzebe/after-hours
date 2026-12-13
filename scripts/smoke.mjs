const BASE = process.env.BASE_URL || "http://localhost:3000";
let pass = 0;
let fail = 0;

async function get(path) {
  const res = await fetch(BASE + path);
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}

async function post(path, payload) {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}

function check(name, ok, detail = "") {
  if (ok) {
    pass += 1;
    console.log(`PASS  ${name}`);
  } else {
    fail += 1;
    console.error(`FAIL  ${name}  ${detail}`);
  }
}

const health = await get("/api/health");
check("health returns 200", health.status === 200, health.status);
check("health reports ok", health.body?.ok === true, JSON.stringify(health.body));
check("universe has 19 companies", health.body?.companies === 19, health.body?.companies);
check("universe has 35 venues", health.body?.venues === 35, health.body?.venues);

const market = await get("/api/market");
check("market returns 200", market.status === 200, market.status);
check("market has 19 companies", market.body?.companies?.length === 19, market.body?.companies?.length);
check("market reports a source", typeof market.body?.source === "string", market.body?.source);
check("market includes fx", Boolean(market.body?.fx), market.body?.fx);

const nvda = await get("/api/stock/NVDA");
check("NVDA returns 200", nvda.status === 200, nvda.status);
check("NVDA has at least three venues", (nvda.body?.venues?.length ?? 0) >= 3, nvda.body?.venues?.length);
check("NVDA has chart history", (nvda.body?.chart?.length ?? 0) > 0, nvda.body?.chart?.length);
check("NVDA has a premium", typeof nvda.body?.bestPremium === "number", nvda.body?.bestPremium);

const spcx = await get("/api/stock/SPCX");
check("SPCX is marked private", spcx.body?.kind === "private", spcx.body?.kind);
check("SPCX has no public premium", spcx.body?.bestPremium === null, spcx.body?.bestPremium);

const missing = await get("/api/stock/NOPE");
check("unknown ticker returns 404", missing.status === 404, missing.status);

const quote = await get("/api/quote?ticker=NVDA&venue=backpack&usd=50");
check("quote returns 200", quote.status === 200, quote.status);
check("quote returns tokens", quote.body?.outTokens > 0, quote.body?.outTokens);
check("quote returns an effective price", quote.body?.effectivePrice > 0, quote.body?.effectivePrice);
check("quote returns a route", Array.isArray(quote.body?.route) && quote.body.route.length > 0, JSON.stringify(quote.body?.route));

const swap = await post("/api/swap", {
  quoteResponse: quote.body?.quoteResponse,
  userPublicKey: "11111111111111111111111111111111",
});
check(
  "swap builds a transaction",
  swap.status === 200 && typeof swap.body?.swapTransaction === "string" && swap.body.swapTransaction.length > 100,
  `${swap.status} ${swap.body?.error ?? ""}`
);

const tooLarge = await get("/api/quote?ticker=NVDA&venue=backpack&usd=100001");
check("quote rejects amounts above the cap", tooLarge.status === 400, tooLarge.status);

const fx = await get("/api/fx");
check("fx returns 200", fx.status === 200, fx.status);
check("fx includes USD at 1", fx.body?.rates?.USD === 1, fx.body?.rates?.USD);
check("fx includes a positive EUR rate", fx.body?.rates?.EUR > 0, fx.body?.rates?.EUR);

const portfolio = await get("/api/portfolio?owner=11111111111111111111111111111111");
check("portfolio returns 200", portfolio.status === 200, portfolio.status);
check("portfolio returns a holdings array", Array.isArray(portfolio.body?.holdings), portfolio.body?.holdings);
check("portfolio returns a total", typeof portfolio.body?.totalUsd === "number", portfolio.body?.totalUsd);

const invalidWallet = await get("/api/portfolio?owner=not-a-wallet");
check("invalid wallet returns 400", invalidWallet.status === 400, invalidWallet.status);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
