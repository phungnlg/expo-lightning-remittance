export type FundingSource = "stripe" | "plaid";

export type FundingResult = {
  source: FundingSource;
  amountUsd: number;
  feeUsd: number;
  settledAt: number;
  reference: string;
};

const RATES = {
  stripe: { feeBps: 290, fixedCents: 30 },
  plaid: { feeBps: 80, fixedCents: 0 },
};

export function quoteFunding(source: FundingSource, amountUsd: number) {
  const r = RATES[source];
  const feeUsd = +((amountUsd * r.feeBps) / 10000 + r.fixedCents / 100).toFixed(2);
  return { source, amountUsd, feeUsd, totalUsd: amountUsd + feeUsd };
}

export async function charge(source: FundingSource, amountUsd: number): Promise<FundingResult> {
  await new Promise((r) => setTimeout(r, source === "stripe" ? 600 : 1200));
  const fee = quoteFunding(source, amountUsd).feeUsd;
  return {
    source,
    amountUsd,
    feeUsd: fee,
    settledAt: Date.now() + (source === "plaid" ? 86_400_000 : 0),
    reference: source === "stripe" ? `pi_${Date.now()}` : `plaid_${Date.now()}`,
  };
}
