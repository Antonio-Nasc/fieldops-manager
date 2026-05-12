import { z } from "zod";

export const coletaStatusSchema = z.enum([
  "pendente",
  "em_rota",
  "entregue",
  "cancelado"
]);

export type ColetaStatus = z.infer<typeof coletaStatusSchema>;

export type Coleta = {
  id: string;
  cliente: string;
  endereco: string;
  status: ColetaStatus;
  pesoRecolhido: number | null;
  observacoes: string | null;
  updatedAt: string;
  syncedAt: string | null;
};

export const finalizacaoColetaStatusSchema = z.enum(["entregue", "cancelado"]);

export type FinalizacaoColetaStatus = z.infer<typeof finalizacaoColetaStatusSchema>;

export const finalizacaoColetaSchema = z.object({
  pesoRecolhido: z.coerce
    .number()
    .positive("Informe um peso recolhido maior que zero.")
    .max(50000, "O peso recolhido parece acima do limite operacional."),
  observacoes: z
    .string()
    .trim()
    .max(500, "Use no maximo 500 caracteres.")
    .optional()
    .default(""),
  status: finalizacaoColetaStatusSchema
});

export type FinalizacaoColetaInput = z.input<typeof finalizacaoColetaSchema>;
export type FinalizacaoColetaPayload = z.output<typeof finalizacaoColetaSchema>;

export type SyncOperation = "finalizar_coleta";

export type SyncQueueItem = {
  id: number;
  entity: "coleta";
  entityId: string;
  operation: SyncOperation;
  payload: string;
  createdAt: string;
  attempts: number;
  lastError: string | null;
};
