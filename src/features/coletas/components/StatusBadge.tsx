import { Text, View } from "react-native";
import type { ColetaStatus } from "../types/coleta";

const statusConfig: Record<
  ColetaStatus,
  { label: string; containerClassName: string; dotClassName: string; textClassName: string }
> = {
  cancelado: {
    containerClassName: "bg-rose-50 border-rose-100",
    dotClassName: "bg-rose-500",
    label: "Cancelado",
    textClassName: "text-rose-700"
  },
  em_rota: {
    containerClassName: "bg-sky-50 border-sky-100",
    dotClassName: "bg-sky-500",
    label: "Em rota",
    textClassName: "text-sky-700"
  },
  entregue: {
    containerClassName: "bg-emerald-50 border-emerald-100",
    dotClassName: "bg-emerald-500",
    label: "Entregue",
    textClassName: "text-emerald-700"
  },
  pendente: {
    containerClassName: "bg-amber-50 border-amber-100",
    dotClassName: "bg-amber-500",
    label: "Pendente",
    textClassName: "text-amber-700"
  }
};

type StatusBadgeProps = {
  status: ColetaStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <View
      className={`flex-row items-center gap-2 rounded-full border px-3 py-1 ${config.containerClassName}`}
    >
      <View className={`h-2 w-2 rounded-full ${config.dotClassName}`} />
      <Text className={`text-xs font-semibold ${config.textClassName}`}>{config.label}</Text>
    </View>
  );
}
