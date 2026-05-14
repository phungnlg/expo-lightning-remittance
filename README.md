# expo-lightning-remittance

React Native (Expo) POC for a cross-border remittance app on the Bitcoin Lightning Network. Sender funds with card / Plaid ACH, recipient receives near-instant settlement in local currency via a Lightning -> fiat off-ramp partner. Designed for Philippines + Vietnam corridors (GCash, Coins.ph payout rails).

## What it shows

- **Lightning Network** send flow: scan or paste a BOLT11 invoice, decode hops / fees / amount, sign + broadcast via Lightspark (or LND) server gateway.
- **Bolt11 decoder** (mock) showing payment hash, amount sat, expiry, destination pubkey, route hints.
- **Third-party payments API** funding leg: Stripe (card) and Plaid (ACH) abstracted behind a `FundingSource` interface.
- **Corridor view** with live mid-market FX (USD -> PHP / VND) and total fee (network sat + spread bps).
- **Recipient payout** options: GCash, Coins.ph, local bank, on-chain refund.
- **Wallet model**: custodial sat balance, per-tx audit row, recipient address book, refund tracking.
- **expo-secure-store** for API tokens, no seed / private keys on device (custodial design).

## Stack

- React Native + Expo + Expo Router
- TypeScript (strict)
- Zustand for state, AsyncStorage for cache, expo-secure-store for tokens
- Lightspark SDK concepts (custodial Lightning wallet, send_payment, request_for_payment)
- Plaid + Stripe (fiat funding)
- Express + Node.js backend stub

## Run

```bash
npm install
npm run start
npm run server     # in another shell
```

`.env`:
```
LIGHTSPARK_API_KEY=
LIGHTSPARK_NODE_ID=
STRIPE_SECRET_KEY=
PLAID_CLIENT_ID=
PLAID_SECRET=
```

POC ships seeded mock data so the send flow is testable end-to-end without API keys.

## Lightning notes

- BOLT11 invoices are decoded server-side. Mobile only carries the encoded string + a server-returned struct.
- Settlement target: < 3 seconds for end-to-end remit (sender confirm -> recipient credit), assuming both sender and recipient nodes have inbound liquidity with the routing hub.
- Refund / failed-payment handling: HTLC timeout triggers a server-side `refundPayment(paymentHash)`; balance unlocked back to user.

## Backend sketch

```
POST /funding/stripe           charge card, credit sat balance after FX conversion
POST /funding/plaid            initiate ACH, credit sat balance on settlement (T+1)
POST /lightning/decode         decode bolt11 -> { amountSat, payeePubkey, paymentHash, fees, expiresAt }
POST /lightning/send           sign + broadcast payment, return paymentId
POST /lightning/quote-fx       USD -> PHP / VND quote with spread + network fee
POST /payout/gcash             instruct partner to credit recipient GCash wallet
POST /payout/coinsph           instruct partner to credit Coins.ph
POST /webhooks/lightspark      payment.succeeded, payment.failed, payment.expired
```
