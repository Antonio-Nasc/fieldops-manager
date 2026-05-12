import "../../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AppProviders } from "../shared/providers/AppProviders";

export default function RootLayout() {
  return (
    <AppProviders>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: "#f8fafc" },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#f8fafc" },
          headerTitleStyle: { color: "#111827", fontWeight: "700" }
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen
          name="coletas/[id]"
          options={{
            headerBackTitle: "Voltar",
            title: "Finalizar coleta"
          }}
        />
      </Stack>
    </AppProviders>
  );
}
