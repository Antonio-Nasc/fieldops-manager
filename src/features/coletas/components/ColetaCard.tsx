import { Pressable, Text, View } from "react-native";
import { StatusBadge } from "./StatusBadge";
import type { Coleta } from "../types/coleta";

type ColetaCardProps = {
  coleta: Coleta;
  onPress: (coleta: Coleta) => void;
};

export function ColetaCard({ coleta, onPress }: ColetaCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className="mb-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
      onPress={() => onPress(coleta)}
      style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {coleta.id}
          </Text>
          <Text className="mt-1 text-lg font-bold text-ink">{coleta.cliente}</Text>
        </View>
        <StatusBadge status={coleta.status} />
      </View>

      <Text className="mt-3 text-sm leading-5 text-slate-600">{coleta.endereco}</Text>

      <View className="mt-4 flex-row items-center justify-between border-t border-slate-100 pt-3">
        <View>
          <Text className="text-xs text-slate-500">Peso recolhido</Text>
          <Text className="mt-1 text-sm font-semibold text-slate-900">
            {coleta.pesoRecolhido ? `${coleta.pesoRecolhido.toFixed(1)} kg` : "Aguardando"}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-xs text-slate-500">Sincronizacao</Text>
          <Text
            className={`mt-1 text-sm font-semibold ${
              coleta.syncedAt ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {coleta.syncedAt ? "Em dia" : "Pendente"}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
