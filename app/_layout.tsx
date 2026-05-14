import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: "#7c3aed" }, headerTintColor: "#fff" }}>
      <Stack.Screen name="index" options={{ title: "LightSend" }} />
      <Stack.Screen name="send" options={{ title: "Send remittance" }} />
      <Stack.Screen name="fund" options={{ title: "Add funds" }} />
      <Stack.Screen name="history" options={{ title: "History" }} />
    </Stack>
  );
}
