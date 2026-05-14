import { useState, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { quoteRemittance, sendPayment, RECIPIENTS } from "@/lib/lightning";
import { useWallet } from "@/store/wallet";

export default function Send() {
  const { rid } = useLocalSearchParams<{ rid?: string }>();
  const [recipientId, setRecipientId] = useState<string>(rid ?? RECIPIENTS[0].id);
  const [amountUsd, setAmountUsd] = useState("50");
  const [sending, setSending] = useState(false);
  const applySend = useWallet((s) => s.applySend);
  const balance = useWallet((s) => s.balanceSat);

  const recipient = RECIPIENTS.find((r) => r.id === recipientId)!;
  const quote = useMemo(
    () => quoteRemittance(parseFloat(amountUsd || "0") || 0, recipient.currency),
    [amountUsd, recipientId]
  );

  const insufficient = quote.amountSat + quote.networkFeeSat > balance;

  const onSend = async () => {
    if (insufficient) {
      Alert.alert("Insufficient balance", "Add funds first.");
      return;
    }
    setSending(true);
    const r = await sendPayment(quote, recipient);
    applySend(quote, recipient, r);
    setSending(false);
    if (r.status === "succeeded") {
      Alert.alert("Sent", `${quote.amountLocal} ${recipient.currency} delivered to ${recipient.name}. Preimage ${r.preimage?.slice(0, 12)}...`, [
        { text: "OK", onPress: () => router.replace("/") },
      ]);
    } else {
      Alert.alert("Payment failed", "HTLC routing failed. Balance unchanged.");
    }
  };

  return (
    <ScrollView style={styles.root}>
      <Text style={styles.h}>Recipient</Text>
      <View style={styles.chips}>
        {RECIPIENTS.map((r) => (
          <Pressable
            key={r.id}
            style={[styles.chip, recipientId === r.id && styles.chipOn]}
            onPress={() => setRecipientId(r.id)}
          >
            <Text style={recipientId === r.id ? styles.chipTxtOn : styles.chipTxt}>
              {r.name} · {r.country}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.h}>You send</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={amountUsd}
        onChangeText={setAmountUsd}
        placeholder="USD"
      />

      <View style={styles.card}>
        <Row label="Recipient gets" value={`${quote.amountLocal.toLocaleString()} ${recipient.currency}`} />
        <Row label="FX rate" value={`1 USD = ${quote.fxRate} ${recipient.currency}`} />
        <Row label="FX spread" value={`${quote.spreadBps} bps`} />
        <Row label="Lightning amount" value={`${quote.amountSat.toLocaleString()} sat`} />
        <Row label="Network fee" value={`${quote.networkFeeSat} sat`} />
        <Row label="Total fee" value={`$${quote.totalFeeUsd}`} />
        <Row label="Payout method" value={recipient.payout} />
        <Row label="Quote expires" value={`${Math.round((quote.expiresAt - Date.now()) / 1000)}s`} />
      </View>

      {insufficient && <Text style={styles.warn}>Insufficient balance.</Text>}

      <Pressable
        style={[styles.cta, (sending || insufficient) && styles.disabled]}
        onPress={onSend}
        disabled={sending || insufficient}
      >
        {sending ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaTxt}>Send via Lightning</Text>}
      </Pressable>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowL}>{label}</Text>
      <Text style={styles.rowR}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16, backgroundColor: "#fff" },
  h: { fontSize: 14, fontWeight: "700", color: "#6b7280", marginTop: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 100, backgroundColor: "#f3f4f6" },
  chipOn: { backgroundColor: "#7c3aed" },
  chipTxt: { color: "#374151", fontSize: 12 },
  chipTxtOn: { color: "#fff", fontSize: 12, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
    fontSize: 18,
  },
  card: { backgroundColor: "#f9fafb", padding: 16, borderRadius: 12, marginTop: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  rowL: { color: "#6b7280", fontSize: 13 },
  rowR: { color: "#0f172a", fontSize: 13, fontWeight: "600" },
  cta: { backgroundColor: "#7c3aed", padding: 16, borderRadius: 12, alignItems: "center", marginTop: 24 },
  disabled: { opacity: 0.4 },
  ctaTxt: { color: "#fff", fontWeight: "700", fontSize: 16 },
  warn: { color: "#dc2626", marginTop: 8, fontSize: 12 },
});
