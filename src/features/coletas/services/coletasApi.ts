import type { Coleta, FinalizacaoColetaPayload } from "../types/coleta";

const now = () => new Date().toISOString();
const wait = (milliseconds: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

let remoteColetas: Coleta[] = [
  {
    id: "COL-1024",
    cliente: "Hospital Santa Helena",
    endereco: "Av. Paulista, 1578 - Bela Vista",
    status: "em_rota",
    pesoRecolhido: null,
    observacoes: null,
    updatedAt: now(),
    syncedAt: now()
  },
  {
    id: "COL-1025",
    cliente: "Condominio Jardim Alto",
    endereco: "Rua Afonso Pena, 88 - Centro",
    status: "pendente",
    pesoRecolhido: null,
    observacoes: null,
    updatedAt: now(),
    syncedAt: now()
  },
  {
    id: "COL-1026",
    cliente: "Rede Mais Express",
    endereco: "Rod. Anhanguera, km 18 - Galpao 4",
    status: "pendente",
    pesoRecolhido: null,
    observacoes: null,
    updatedAt: now(),
    syncedAt: now()
  },
  {
    id: "COL-1027",
    cliente: "Clinica Nova Vida",
    endereco: "Rua das Flores, 415 - Sala 1202",
    status: "entregue",
    pesoRecolhido: 84.5,
    observacoes: "Material lacrado e conferencia concluida.",
    updatedAt: now(),
    syncedAt: now()
  }
];

export async function fetchRemoteColetas() {
  await wait(650);
  return remoteColetas.map((coleta) => ({ ...coleta }));
}

export async function fetchRemoteColetaById(coletaId: string) {
  await wait(350);
  return remoteColetas.find((coleta) => coleta.id === coletaId) ?? null;
}

export async function finalizeColetaRemote(
  coletaId: string,
  payload: FinalizacaoColetaPayload
) {
  await wait(500);

  const updatedAt = now();
  const updatedColeta = remoteColetas.find((coleta) => coleta.id === coletaId);

  if (!updatedColeta) {
    throw new Error("Coleta nao encontrada na API mock.");
  }

  remoteColetas = remoteColetas.map((coleta) => {
    if (coleta.id !== coletaId) {
      return coleta;
    }

    return {
      ...coleta,
      observacoes: payload.observacoes,
      pesoRecolhido: payload.pesoRecolhido,
      status: payload.status,
      syncedAt: updatedAt,
      updatedAt
    };
  });

  return remoteColetas.find((coleta) => coleta.id === coletaId) ?? null;
}
