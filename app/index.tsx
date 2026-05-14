import { View, Text, Pressable, StyleSheet, FlatList } from "react-native";
import { router } from "expo-router";
import { useWallet } from "@/store/wallet";
import { RECIPIENTS } from "@/lib/lightning";

export default function Home() {
  const balance = useWallet((s) => s.balanceSat);
  const usdEstimate = ((balance / 100_000_000) * 88_000).toFixed(2);

  return (
    <View style={styles.root}>
      <View style={styles.balance}>
        <Text style={styles.label}>Balance</Text>
        <Text style={styles.sat}>{balance.toLocaleString()} sat</Text>
        <Text style={styles.usd}>≈ ${usdEstimate} USD</Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.cta} onPress={() => router.push("/send")}>
          <Text style={styles.ctaTxt}>Send</Text>
        </Pressable>
        <Pressable style={[styles.cta, styles.alt]} onPress={() => router.push("/fund")}>
          <Text style={styles.ctaTxt}>Add funds</Text>
        </Pressable>
        <Pressable style={[styles.cta, styles.dark]} onPress={() => router.push("/history")}>
          <Text style={styles.ctaTxt}>History</Text>
        </Pressable>
      </View>

      <Text style={styles.h}>Recipients</Text>
      <FlatList
        data={RECIPIENTS}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => router.push({ pathname: "/send", params: { rid: item.id } })}>
            <Text style={styles.name}>
              {item.name} · {item.country}
            </Text>
            <Text style={styles.sub}>
              {item.payout} · {item.ref}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16, backgroundColor: "#fff" },
  balance: { padding: 20, borderRadius: 16, backgroundColor: "#7c3aed" },
  label: { color: "#ddd6fe", fontSize: 12 },
  sat: { color: "#fff", fontSize: 32, fontWeight: "800", marginTop: 4 },
  usd: { color: "#ddd6fe", marginTop: 2 },
  actions: { flexDirection: "row", gap: 8, marginTop: 16 },
  cta: { flex: 1, backgroundColor: "#7c3aed", padding: 12, borderRadius: 12, alignItems: "center" },
  alt: { backgroundColor: "#1e40af" },
  dark: { backgroundColor: "#0f172a" },
  ctaTxt: { color: "#fff", fontWeight: "700" },
  h: { fontSize: 16, fontWeight: "700", marginTop: 20, marginBottom: 8 },
  row: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#e5e7eb" },
  name: { fontSize: 16, fontWeight: "600" },
  sub: { fontSize: 12, color: "#6b7280", marginTop: 2 },
});
