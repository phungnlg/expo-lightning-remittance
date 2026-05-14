import express from "express";

const app = express();
app.use(express.json());

// Stub backend - production wiring needs Lightspark SDK, Stripe SDK, Plaid SDK.

app.post("/lightning/decode", (req, res) => {
  // call lightspark.decodeInvoice or LND DecodePayReq with req.body.invoice
  res.json({ ok: true, amountSat: 50_000, payeePubkey: "02abc...", paymentHash: "deadbeef..." });
});

app.post("/lightning/send", (req, res) => {
  // call lightspark.payInvoice -> stream HTLC events back via /webhooks/lightspark
  res.json({ paymentId: `lnp_${Date.now()}`, status: "pending" });
});

app.post("/funding/stripe", (req, res) => {
  // stripe.paymentIntents.create + on success credit sat balance after FX
  res.json({ ok: true, reference: `pi_${Date.now()}` });
});

app.post("/funding/plaid", (req, res) => {
  // plaid.transferAuthorizationCreate + transferCreate (ACH)
  res.json({ ok: true, reference: `plaid_${Date.now()}` });
});

app.post("/payout/gcash", (req, res) => {
  // call GCash partner API to credit recipient wallet
  res.json({ ok: true });
});

app.post("/webhooks/lightspark", (req, res) => {
  // payment.succeeded -> mark Tx succeeded + emit push
  // payment.failed -> refund sat balance
  res.json({ ok: true });
});

app.listen(4001, () => console.log("server on :4001"));
