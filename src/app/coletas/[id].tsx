import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { FinalizacaoColetaForm } from "../../features/coletas/components/FinalizacaoColetaForm";
import { StatusBadge } from "../../features/coletas/components/StatusBadge";
import { useColeta, useFinalizeColeta } from "../../features/coletas/hooks/useColetas";
import type { FinalizacaoColetaPayload } from "../../features/coletas/types/coleta";

export default function DetalheColetaScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const coletaId = Array.isArray(params.id) ? params.id[0] ?? null : params.id ?? null;
  const { data: coleta, isLoading } = useColeta(coletaId);
  const finalizeMutation = useFinalizeColeta();

  const submit = async (payload: FinalizacaoColetaPayload) => {
    if (!coletaId) {
      return;
    }

    const result = await finalizeMutation.mutateAsync({ coletaId, payload });

    Alert.alert(
      "Finalizacao salva",
      result.queued
        ? "A alteracao foi salva no dispositivo e entrou na fila de sincronizacao."
        : "A alteracao foi salva e sincronizada com a API mock.",
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-slate-50 p-5">
        <View className="h-40 rounded-lg bg-slate-200" />
        <View className="mt-4 h-96 rounded-lg bg-white" />
      </View>
    );
  }

  if (!coleta) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 p-8">
        <Text className="text-center text-xl font-black text-ink">Coleta indisponivel</Text>
        <Text className="mt-2 text-center text-sm leading-5 text-slate-500">
          O registro nao esta no cache local e nao foi possivel recupera-lo agora.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-slate-50"
    >
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {coleta.id}
              </Text>
              <Text className="mt-1 text-2xl font-black text-ink">{coleta.cliente}</Text>
            </View>
            <StatusBadge status={coleta.status} />
          </View>
          <Text className="mt-3 text-sm leading-5 text-slate-600">{coleta.endereco}</Text>
        </View>

        <View className="mt-4">
          <FinalizacaoColetaForm
            coleta={coleta}
            isSubmitting={finalizeMutation.isPending}
            onSubmit={submit}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
