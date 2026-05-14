import { View, Text, FlatList, StyleSheet } from "react-native";
import { useWallet } from "@/store/wallet";
import { RECIPIENTS } from "@/lib/lightning";

export default function History() {
  const txs = useWallet((s) => s.txs);

  return (
    <View style={styles.root}>
      <FlatList
        data={txs}
        keyExtractor={(t) => t.id}
        ListEmptyComponent={<Text style={styles.empty}>No transactions yet.</Text>}
        renderItem={({ item }) => {
          const recipient = item.recipientId ? RECIPIENTS.find((r) => r.id === item.recipientId) : null;
          return (
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.kind}>
                  {item.kind === "send" ? `→ ${recipient?.name ?? "Unknown"}` : item.kind === "fund" ? "+ Funded" : "Refund"}
                </Text>
                <Text style={styles.sub}>
                  {new Date(item.createdAt).toLocaleString()} · {item.status} · {item.ref}
                </Text>
              </View>
              <Text
                style={[
                  styles.amt,
                  { color: item.status === "failed" ? "#dc2626" : item.kind === "fund" ? "#16a34a" : "#0f172a" },
                ]}
              >
                {item.kind === "fund" ? "+" : "-"}${item.amountUsd}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16, backgroundColor: "#fff" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#e5e7eb",
  },
  kind: { fontSize: 15, fontWeight: "600" },
  sub: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
  amt: { fontSize: 16, fontWeight: "700" },
  empty: { color: "#9ca3af", textAlign: "center", marginTop: 32 },
});
