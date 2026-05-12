import * as Network from "expo-network";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  enqueueColetaFinalizacao,
  getAllColetas,
  getColetaById,
  markColetaAsSynced,
  saveFinalizacaoLocal,
  upsertColetas
} from "../services/coletasLocalService";
import {
  fetchRemoteColetaById,
  fetchRemoteColetas,
  finalizeColetaRemote
} from "../services/coletasApi";
import type { FinalizacaoColetaPayload } from "../types/coleta";

type NetworkSnapshot = {
  isConnected?: boolean | null;
  isInternetReachable?: boolean | null;
};

export const coletasQueryKeys = {
  all: ["coletas"] as const,
  detail: (coletaId: string) => ["coletas", "detail", coletaId] as const,
  list: (isOnline: boolean) => ["coletas", "list", { isOnline }] as const,
  queueCount: () => ["coletas", "sync-queue-count"] as const
};

export function getIsOnline(state: NetworkSnapshot | null | undefined) {
  return state?.isConnected === true && state.isInternetReachable !== false;
}

export function useColetas() {
  const networkState = Network.useNetworkState();
  const isOnline = getIsOnline(networkState);

  return useQuery({
    queryKey: coletasQueryKeys.list(isOnline),
    queryFn: async () => {
      const localColetas = await getAllColetas();

      if (!isOnline) {
        return localColetas;
      }

      try {
        const remoteColetas = await fetchRemoteColetas();
        await upsertColetas(remoteColetas);
        return getAllColetas();
      } catch (error) {
        if (localColetas.length > 0) {
          return localColetas;
        }

        throw error;
      }
    }
  });
}

export function useColeta(coletaId: string | null) {
  return useQuery({
    enabled: Boolean(coletaId),
    queryKey: coletaId ? coletasQueryKeys.detail(coletaId) : ["coletas", "detail", "empty"],
    queryFn: async () => {
      if (!coletaId) {
        return null;
      }

      const localColeta = await getColetaById(coletaId);

      if (localColeta) {
        return localColeta;
      }

      const networkState = await Network.getNetworkStateAsync();

      if (!getIsOnline(networkState)) {
        return null;
      }

      const remoteColeta = await fetchRemoteColetaById(coletaId);

      if (remoteColeta) {
        await upsertColetas([remoteColeta]);
      }

      return getColetaById(coletaId);
    }
  });
}

type FinalizarColetaInput = {
  coletaId: string;
  payload: FinalizacaoColetaPayload;
};

type FinalizarColetaResult = {
  queued: boolean;
};

export function useFinalizeColeta() {
  const queryClient = useQueryClient();
  const networkState = Network.useNetworkState();
  const isOnline = getIsOnline(networkState);

  return useMutation<FinalizarColetaResult, Error, FinalizarColetaInput>({
    mutationFn: async ({ coletaId, payload }) => {
      await saveFinalizacaoLocal(coletaId, payload, null);

      if (!isOnline) {
        await enqueueColetaFinalizacao(coletaId, payload);
        return { queued: true };
      }

      try {
        await finalizeColetaRemote(coletaId, payload);
        await markColetaAsSynced(coletaId, new Date().toISOString());
        return { queued: false };
      } catch (error) {
        await enqueueColetaFinalizacao(coletaId, payload);
        return { queued: true };
      }
    },
    onSuccess: async (_result, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: coletasQueryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: coletasQueryKeys.detail(variables.coletaId)
        }),
        queryClient.invalidateQueries({ queryKey: coletasQueryKeys.queueCount() })
      ]);
    }
  });
}
