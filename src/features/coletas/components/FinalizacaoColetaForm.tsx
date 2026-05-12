import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Pressable, Text, TextInput, View } from "react-native";
import {
  finalizacaoColetaSchema,
  type Coleta,
  type FinalizacaoColetaInput,
  type FinalizacaoColetaPayload,
  type FinalizacaoColetaStatus
} from "../types/coleta";

type FinalizacaoColetaFormProps = {
  coleta: Coleta;
  isSubmitting: boolean;
  onSubmit: (payload: FinalizacaoColetaPayload) => Promise<void>;
};

const statusOptions: Array<{ label: string; value: FinalizacaoColetaStatus }> = [
  { label: "Entregue", value: "entregue" },
  { label: "Cancelado", value: "cancelado" }
];

export function FinalizacaoColetaForm({
  coleta,
  isSubmitting,
  onSubmit
}: FinalizacaoColetaFormProps) {
  const {
    control,
    formState: { errors },
    handleSubmit
  } = useForm<FinalizacaoColetaInput, unknown, FinalizacaoColetaPayload>({
    defaultValues: {
      observacoes: coleta.observacoes ?? "",
      pesoRecolhido: coleta.pesoRecolhido ? String(coleta.pesoRecolhido) : "",
      status: coleta.status === "cancelado" ? "cancelado" : "entregue"
    },
    resolver: zodResolver(finalizacaoColetaSchema)
  });

  const submit = handleSubmit(async (payload) => {
    await onSubmit(payload);
  });

  return (
    <View className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <Text className="text-base font-bold text-ink">Finalizacao da coleta</Text>
      <Text className="mt-1 text-sm text-slate-500">
        Registre o resultado operacional para sincronizar com a central.
      </Text>

      <View className="mt-5">
        <Text className="mb-2 text-sm font-semibold text-slate-700">Peso recolhido</Text>
        <Controller
          control={control}
          name="pesoRecolhido"
          render={({ field: { onBlur, onChange, value } }) => (
            <TextInput
              className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-base text-ink"
              keyboardType="decimal-pad"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Ex: 124.5"
              placeholderTextColor="#94a3b8"
              value={typeof value === "string" ? value : ""}
            />
          )}
        />
        {errors.pesoRecolhido?.message ? (
          <Text className="mt-2 text-xs font-medium text-rose-600">
            {errors.pesoRecolhido.message}
          </Text>
        ) : null}
      </View>

      <View className="mt-5">
        <Text className="mb-2 text-sm font-semibold text-slate-700">Status</Text>
        <Controller
          control={control}
          name="status"
          render={({ field: { onChange, value } }) => (
            <View className="flex-row gap-2">
              {statusOptions.map((option) => {
                const selected = value === option.value;

                return (
                  <Pressable
                    className={`flex-1 rounded-lg border px-4 py-3 ${
                      selected
                        ? "border-field-500 bg-field-50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                    key={option.value}
                    onPress={() => onChange(option.value)}
                  >
                    <Text
                      className={`text-center text-sm font-bold ${
                        selected ? "text-field-700" : "text-slate-600"
                      }`}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        />
      </View>

      <View className="mt-5">
        <Text className="mb-2 text-sm font-semibold text-slate-700">Observacoes</Text>
        <Controller
          control={control}
          name="observacoes"
          render={({ field: { onBlur, onChange, value } }) => (
            <TextInput
              className="min-h-28 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-base text-ink"
              multiline
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Detalhes da coleta, ocorrencias ou justificativa."
              placeholderTextColor="#94a3b8"
              textAlignVertical="top"
              value={typeof value === "string" ? value : ""}
            />
          )}
        />
        {errors.observacoes?.message ? (
          <Text className="mt-2 text-xs font-medium text-rose-600">
            {errors.observacoes.message}
          </Text>
        ) : null}
      </View>

      <Pressable
        className={`mt-6 rounded-lg px-4 py-4 ${
          isSubmitting ? "bg-slate-300" : "bg-field-600"
        }`}
        disabled={isSubmitting}
        onPress={submit}
      >
        <Text className="text-center text-base font-bold text-white">
          {isSubmitting ? "Salvando..." : "Salvar finalizacao"}
        </Text>
      </Pressable>
    </View>
  );
}
