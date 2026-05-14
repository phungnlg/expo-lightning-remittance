export type Bolt11 = {
  raw: string;
  amountSat: number;
  payeePubkey: string;
  paymentHash: string;
  description: string;
  expiresAt: number;
  feeReserveSat: number;
  routeHints: string[];
};

export type PaymentResult = {
  paymentId: string;
  paymentHash: string;
  status: "pending" | "succeeded" | "failed" | "expired";
  preimage?: string;
  feePaidSat?: number;
  durationMs?: number;
};

export type PayoutMethod = "gcash" | "coinsph" | "bank" | "onchain";

export type Recipient = {
  id: string;
  name: string;
  country: "PH" | "VN" | "MX";
  currency: "PHP" | "VND" | "MXN";
  payout: PayoutMethod;
  ref: string;
};

export type Quote = {
  amountUsd: number;
  amountSat: number;
  amountLocal: number;
  fxRate: number;
  spreadBps: number;
  networkFeeSat: number;
  totalFeeUsd: number;
  expiresAt: number;
};

export const RECIPIENTS: Recipient[] = [
  { id: "r1", name: "Mama Rosa", country: "PH", currency: "PHP", payout: "gcash", ref: "+63 917 123 4567" },
  { id: "r2", name: "Ate Lily", country: "PH", currency: "PHP", payout: "coinsph", ref: "lily@coins.ph" },
  { id: "r3", name: "Anh Hoa", country: "VN", currency: "VND", payout: "bank", ref: "Vietcombank 0123456" },
  { id: "r4", name: "Brother Tomas", country: "MX", currency: "MXN", payout: "onchain", ref: "bc1qxy..." },
];

const FX = { PHP: 56.4, VND: 25450, MXN: 17.1 };
const SAT_PER_BTC = 100_000_000;
const BTC_USD = 88_000;

export function decodeBolt11(raw: string): Bolt11 {
  // Mock decoder. Production: server calls lightspark or LND `DecodePayReq`.
  const amountSat = parseAmountFromRaw(raw);
  return {
    raw,
    amountSat,
    payeePubkey: "02" + hash(raw).slice(0, 64),
    paymentHash: hash(raw).slice(0, 64),
    description: "Lightning remittance",
    expiresAt: Date.now() + 60 * 60 * 1000,
    feeReserveSat: Math.max(1, Math.round(amountSat * 0.001)),
    routeHints: ["lsp.lightspark.com -> dest"],
  };
}

export function quoteRemittance(amountUsd: number, currency: "PHP" | "VND" | "MXN"): Quote {
  const fxRate = FX[currency];
  const spreadBps = 50;
  const amountLocal = +(amountUsd * fxRate * (1 - spreadBps / 10000)).toFixed(2);
  const amountSat = Math.round((amountUsd / BTC_USD) * SAT_PER_BTC);
  const networkFeeSat = Math.max(10, Math.round(amountSat * 0.0005));
  const totalFeeUsd = +(amountUsd * (spreadBps / 10000) + (networkFeeSat / SAT_PER_BTC) * BTC_USD).toFixed(2);
  return {
    amountUsd,
    amountSat,
    amountLocal,
    fxRate,
    spreadBps,
    networkFeeSat,
    totalFeeUsd,
    expiresAt: Date.now() + 60_000,
  };
}

export async function sendPayment(quote: Quote, recipient: Recipient): Promise<PaymentResult> {
  // Production: POST /lightning/send -> server signs + broadcasts via lightspark.
  await delay(800);
  if (Math.random() < 0.02) {
    return {
      paymentId: `lnp_${Date.now()}`,
      paymentHash: hash(`${quote.amountSat}_${recipient.id}`).slice(0, 64),
      status: "failed",
    };
  }
  return {
    paymentId: `lnp_${Date.now()}`,
    paymentHash: hash(`${quote.amountSat}_${recipient.id}`).slice(0, 64),
    status: "succeeded",
    preimage: hash(`preimage_${Date.now()}`).slice(0, 64),
    feePaidSat: quote.networkFeeSat,
    durationMs: 1800,
  };
}

function parseAmountFromRaw(raw: string): number {
  const m = raw.match(/(\d+)([munp]?)/);
  if (!m) return 50_000;
  const n = parseInt(m[1], 10);
  const unit = m[2];
  switch (unit) {
    case "m":
      return Math.round(n * 100_000);
    case "u":
      return Math.round(n * 100);
    case "n":
      return Math.round(n * 0.1);
    case "p":
      return Math.max(1, Math.round(n * 0.0001));
    default:
      return n * 100_000_000;
  }
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function hash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h).toString(16).padStart(64, "0");
}
