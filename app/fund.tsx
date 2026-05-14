import { useState } from "react";
import { View, Text, Pressable, TextInput, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { router } from "expo-router";
import { quoteFunding, charge, FundingSource } from "@/lib/funding";
import { useWallet } from "@/store/wallet";

export default function Fund() {
  const [source, setSource] = useState<FundingSource>("stripe");
  const [amount, setAmount] = useState("100");
  const [loading, setLoading] = useState(false);
  const applyFunding = useWallet((s) => s.applyFunding);

  const amountUsd = parseFloat(amount || "0") || 0;
  const q = quoteFunding(source, amountUsd);

  const onCharge = async () => {
    setLoading(true);
    const r = await charge(source, amountUsd);
    const sat = Math.round((amountUsd / 88_000) * 100_000_000);
    applyFunding(r, sat);
    setLoading(false);
    Alert.alert(
      "Funded",
      source === "stripe"
        ? `Card charged. ${sat.toLocaleString()} sat credited.`
        : `ACH initiated. ${sat.toLocaleString()} sat will credit on settlement (T+1).`,
      [{ text: "OK", onPress: () => router.replace("/") }]
    );
  };

  return (
    <View style={styles.root}>
      <Text style={styles.h}>Funding source</Text>
      <View style={styles.row}>
        <Pressable style={[styles.src, source === "stripe" && styles.srcOn]} onPress={() => setSource("stripe")}>
          <Text style={source === "stripe" ? styles.srcTxtOn : styles.srcTxt}>Stripe card</Text>
          <Text style={styles.srcFee}>2.9% + 30c</Text>
        </Pressable>
        <Pressable style={[styles.src, source === "plaid" && styles.srcOn]} onPress={() => setSource("plaid")}>
          <Text style={source === "plaid" ? styles.srcTxtOn : styles.srcTxt}>Plaid ACH</Text>
          <Text style={styles.srcFee}>0.8%</Text>
        </Pressable>
      </View>

      <Text style={styles.h}>Amount</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
        placeholder="USD"
      />

      <View style={styles.card}>
        <Quote label="Amount" value={`$${q.amountUsd}`} />
        <Quote label="Fee" value={`$${q.feeUsd}`} />
        <Quote label="Total charge" value={`$${q.totalUsd}`} />
      </View>

      <Pressable style={styles.cta} onPress={onCharge} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaTxt}>Confirm</Text>}
      </Pressable>
    </View>
  );
}

function Quote({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.qrow}>
      <Text style={styles.qL}>{label}</Text>
      <Text style={styles.qR}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16, backgroundColor: "#fff" },
  h: { fontSize: 14, fontWeight: "700", color: "#6b7280", marginTop: 16 },
  row: { flexDirection: "row", gap: 12, marginTop: 8 },
  src: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
  },
  srcOn: { backgroundColor: "#7c3aed" },
  srcTxt: { color: "#374151", fontWeight: "600" },
  srcTxtOn: { color: "#fff", fontWeight: "700" },
  srcFee: { color: "#9ca3af", fontSize: 11, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
    fontSize: 18,
  },
  card: { backgroundColor: "#f9fafb", padding: 16, borderRadius: 12, marginTop: 16 },
  qrow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  qL: { color: "#6b7280" },
  qR: { fontWeight: "600" },
  cta: { backgroundColor: "#7c3aed", padding: 16, borderRadius: 12, alignItems: "center", marginTop: 24 },
  ctaTxt: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
