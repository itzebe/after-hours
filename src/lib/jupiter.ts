const BASE = "https://lite-api.jup.ag/swap/v1";

export interface JupiterQuote {
  inputMint: string;
  inAmount: string;
  outputMint: string;
  outAmount: string;
  otherAmountThreshold?: string;
  swapMode?: string;
  slippageBps?: number;
  priceImpactPct?: string;
  routePlan?: Array<{ swapInfo?: { label?: string } }>;
  [key: string]: unknown;
}

export class JupiterError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function getQuote(input: {
  inputMint: string;
  outputMint: string;
  amount: number;
  slippageBps?: number;
}): Promise<JupiterQuote> {
  const params = new URLSearchParams({
    inputMint: input.inputMint,
    outputMint: input.outputMint,
    amount: String(input.amount),
    slippageBps: String(input.slippageBps ?? 50),
    restrictIntermediateTokens: "true",
  });
  const res = await fetch(`${BASE}/quote?${params.toString()}`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.outAmount) {
    throw new JupiterError(res.status, body?.error || body?.errorMessage || "No route found");
  }
  return body as JupiterQuote;
}

export async function buildSwap(quoteResponse: JupiterQuote, userPublicKey: string): Promise<string> {
  const res = await fetch(`${BASE}/swap`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      quoteResponse,
      userPublicKey,
      wrapAndUnwrapSol: true,
      dynamicComputeUnitLimit: true,
      prioritizationFeeLamports: "auto",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.swapTransaction) {
    throw new JupiterError(res.status, body?.error || body?.errorMessage || "Could not build the transaction");
  }
  return body.swapTransaction as string;
}

export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
