import { useMemo } from "react";
import { router } from "expo-router";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  Text,
  TextInput,
  View
} from "react-native";
import { ColetaCard } from "../features/coletas/components/ColetaCard";
import { ColetaListSkeleton } from "../features/coletas/components/ColetaListSkeleton";
import { useColetas, getIsOnline } from "../features/coletas/hooks/useColetas";
import { useSyncColetas } from "../features/coletas/hooks/useSyncColetas";
import {
  type ColetasStatusFilter,
  useColetasStore
} from "../features/coletas/store/coletasStore";
import type { Coleta } from "../features/coletas/types/coleta";
import * as Network from "expo-network";

const filters: Array<{ label: string; value: ColetasStatusFilter }> = [
  { label: "Todos", value: "todos" },
  { label: "Pendentes", value: "pendente" },
  { label: "Em rota", value: "em_rota" },
  { label: "Entregues", value: "entregue" },
  { label: "Canceladas", value: "cancelado" }
];

export default function ColetasDashboardScreen() {
  const { data: coletas = [], isFetching, isLoading, refetch } = useColetas();
  const { isSyncing, pendingCount, sync } = useSyncColetas({ autoStart: false });
  const networkState = Network.useNetworkState();
  const isOnline = getIsOnline(networkState);
  const search = useColetasStore((state) => state.search);
  const setSearch = useColetasStore((state) => state.setSearch);
  const statusFilter = useColetasStore((state) => state.statusFilter);
  const setStatusFilter = useColetasStore((state) => state.setStatusFilter);

  const filteredColetas = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return coletas.filter((coleta) => {
      const matchesStatus = statusFilter === "todos" || coleta.status === statusFilter;
      const matchesSearch =
        normalizedSearch.length === 0 ||
        coleta.id.toLowerCase().includes(normalizedSearch) ||
        coleta.cliente.toLowerCase().includes(normalizedSearch) ||
        coleta.endereco.toLowerCase().includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [coletas, search, statusFilter]);

  const metrics = useMemo(() => {
    const pending = coletas.filter(
      (coleta) => coleta.status === "pendente" || coleta.status === "em_rota"
    ).length;
    const finished = coletas.filter(
      (coleta) => coleta.status === "entregue" || coleta.status === "cancelado"
    ).length;

    return {
      finished,
      pending,
      total: coletas.length
    };
  }, [coletas]);

  const openDetails = (coleta: Coleta) => {
    router.push({ pathname: "/coletas/[id]", params: { id: coleta.id } });
  };

  const renderHeader = () => (
    <View className="px-5 pb-4 pt-4">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <Text className="text-sm font-semibold uppercase tracking-wide text-field-600">
            FieldOps Manager
          </Text>
          <Text className="mt-1 text-3xl font-black text-ink">Coletas de campo</Text>
        </View>

        <View
          className={`rounded-full px-3 py-2 ${
            isOnline ? "bg-emerald-50" : "bg-amber-50"
          }`}
        >
          <Text
            className={`text-xs font-bold ${isOnline ? "text-emerald-700" : "text-amber-700"}`}
          >
            {isOnline ? "Online" : "Offline"}
          </Text>
        </View>
      </View>

      <View className="mt-5 flex-row gap-3">
        <MetricCard label="Total" value={metrics.total} />
        <MetricCard label="Abertas" value={metrics.pending} />
        <MetricCard label="Fechadas" value={metrics.finished} />
      </View>

      <View className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1">
            <Text className="text-sm font-bold text-ink">Fila de sincronizacao</Text>
            <Text className="mt-1 text-sm text-slate-500">
              {pendingCount === 0
                ? "Nenhuma alteracao pendente."
                : `${pendingCount} alteracao(oes) aguardando envio.`}
            </Text>
          </View>
          <Pressable
            className={`rounded-lg px-4 py-3 ${
              isOnline && pendingCount > 0 ? "bg-field-600" : "bg-slate-200"
            }`}
            disabled={!isOnline || pendingCount === 0 || isSyncing}
            onPress={() => {
              void sync();
            }}
          >
            <Text
              className={`text-sm font-bold ${
                isOnline && pendingCount > 0 ? "text-white" : "text-slate-500"
              }`}
            >
              {isSyncing ? "Enviando" : "Sincronizar"}
            </Text>
          </Pressable>
        </View>
      </View>

      <TextInput
        className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-3 text-base text-ink"
        onChangeText={setSearch}
        placeholder="Buscar por cliente, endereco ou ID"
        placeholderTextColor="#94a3b8"
        value={search}
      />

      <View className="mt-4 flex-row flex-wrap gap-2">
        {filters.map((filter) => {
          const selected = statusFilter === filter.value;

          return (
            <Pressable
              className={`rounded-full border px-4 py-2 ${
                selected ? "border-field-500 bg-field-50" : "border-slate-200 bg-white"
              }`}
              key={filter.value}
              onPress={() => setStatusFilter(filter.value)}
            >
              <Text
                className={`text-sm font-semibold ${
                  selected ? "text-field-700" : "text-slate-600"
                }`}
              >
                {filter.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      {isLoading ? (
        <>
          {renderHeader()}
          <ColetaListSkeleton />
        </>
      ) : (
        <FlatList
          ListEmptyComponent={
            <View className="mx-5 rounded-lg border border-dashed border-slate-300 bg-white p-8">
              <Text className="text-center text-base font-bold text-ink">
                Nenhuma coleta encontrada
              </Text>
              <Text className="mt-2 text-center text-sm text-slate-500">
                Ajuste os filtros ou sincronize quando houver rede.
              </Text>
            </View>
          }
          ListHeaderComponent={renderHeader}
          contentContainerStyle={{ paddingBottom: 32 }}
          data={filteredColetas}
          initialNumToRender={8}
          keyExtractor={(item) => item.id}
          maxToRenderPerBatch={8}
          refreshControl={
            <RefreshControl refreshing={isFetching} onRefresh={() => void refetch()} />
          }
          removeClippedSubviews={Platform.OS !== "web"}
          renderItem={({ item }) => (
            <View className="px-5">
              <ColetaCard coleta={item} onPress={openDetails} />
            </View>
          )}
          windowSize={7}
        />
      )}
    </SafeAreaView>
  );
}

type MetricCardProps = {
  label: string;
  value: number;
};

function MetricCard({ label, value }: MetricCardProps) {
  return (
    <View className="flex-1 rounded-lg border border-slate-200 bg-white p-4">
      <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </Text>
      <Text className="mt-2 text-2xl font-black text-ink">{value}</Text>
    </View>
  );
}
