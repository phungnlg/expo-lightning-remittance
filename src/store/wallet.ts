import { create } from "zustand";
import { PaymentResult, Recipient, Quote } from "@/lib/lightning";
import { FundingResult } from "@/lib/funding";

export type Tx = {
  id: string;
  kind: "fund" | "send" | "refund";
  amountUsd: number;
  amountSat?: number;
  recipientId?: string;
  status: "pending" | "succeeded" | "failed";
  createdAt: number;
  ref: string;
};

type WalletState = {
  balanceSat: number;
  txs: Tx[];
  applyFunding: (f: FundingResult, amountSat: number) => void;
  applySend: (quote: Quote, recipient: Recipient, result: PaymentResult) => void;
};

export const useWallet = create<WalletState>((set, get) => ({
  balanceSat: 250_000, // seed for demo
  txs: [
    {
      id: "seed1",
      kind: "fund",
      amountUsd: 220,
      amountSat: 250_000,
      status: "succeeded",
      createdAt: Date.now() - 86_400_000,
      ref: "seed",
    },
  ],
  applyFunding: (f, amountSat) =>
    set({
      balanceSat: get().balanceSat + amountSat,
      txs: [
        {
          id: `tx_${Date.now()}`,
          kind: "fund",
          amountUsd: f.amountUsd,
          amountSat,
          status: "succeeded",
          createdAt: Date.now(),
          ref: f.reference,
        },
        ...get().txs,
      ],
    }),
  applySend: (quote, recipient, result) => {
    if (result.status === "succeeded") {
      set({
        balanceSat: get().balanceSat - quote.amountSat - quote.networkFeeSat,
        txs: [
          {
            id: result.paymentId,
            kind: "send",
            amountUsd: quote.amountUsd,
            amountSat: quote.amountSat,
            recipientId: recipient.id,
            status: "succeeded",
            createdAt: Date.now(),
            ref: result.paymentHash.slice(0, 16),
          },
          ...get().txs,
        ],
      });
    } else {
      set({
        txs: [
          {
            id: result.paymentId,
            kind: "send",
            amountUsd: quote.amountUsd,
            amountSat: quote.amountSat,
            recipientId: recipient.id,
            status: "failed",
            createdAt: Date.now(),
            ref: result.paymentHash.slice(0, 16),
          },
          ...get().txs,
        ],
      });
    }
  },
}));
