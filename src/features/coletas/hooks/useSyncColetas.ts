import { useEffect } from "react";
import * as Network from "expo-network";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { coletasQueryKeys, getIsOnline } from "./useColetas";
import { finalizeColetaRemote } from "../services/coletasApi";
import {
  deleteSyncQueueItem,
  getPendingSyncCount,
  getPendingSyncQueue,
  markColetaAsSynced,
  markSyncQueueItemFailed
} from "../services/coletasLocalService";
import { finalizacaoColetaSchema } from "../types/coleta";

type UseSyncColetasOptions = {
  autoStart?: boolean;
};

type SyncResult = {
  failed: number;
  synced: number;
  syncedAt: string | null;
};

export function useSyncColetas(options: UseSyncColetasOptions = {}) {
  const { autoStart = true } = options;
  const networkState = Network.useNetworkState();
  const isOnline = getIsOnline(networkState);
  const queryClient = useQueryClient();

  const queueCountQuery = useQuery({
    queryKey: coletasQueryKeys.queueCount(),
    queryFn: getPendingSyncCount,
    refetchInterval: 10000
  });

  const syncMutation = useMutation<SyncResult>({
    mutationFn: flushColetasSyncQueue,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: coletasQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: coletasQueryKeys.queueCount() })
      ]);
    }
  });
  const { error, isPending, mutate, mutateAsync } = syncMutation;
  const pendingCount = queueCountQuery.data ?? 0;

  useEffect(() => {
    if (autoStart && isOnline && pendingCount > 0 && !isPending) {
      mutate();
    }
  }, [autoStart, isOnline, isPending, mutate, pendingCount]);

  return {
    isOnline,
    isSyncing: isPending,
    pendingCount,
    sync: mutateAsync,
    syncError: error
  };
}

async function flushColetasSyncQueue(): Promise<SyncResult> {
  const queue = await getPendingSyncQueue();
  let synced = 0;
  let failed = 0;
  let syncedAt: string | null = null;

  for (const item of queue) {
    try {
      const payload = finalizacaoColetaSchema.parse(JSON.parse(item.payload));

      if (item.entity !== "coleta" || item.operation !== "finalizar_coleta") {
        throw new Error("Operacao de sincronizacao nao suportada.");
      }

      await finalizeColetaRemote(item.entityId, payload);

      syncedAt = new Date().toISOString();
      await markColetaAsSynced(item.entityId, syncedAt);
      await deleteSyncQueueItem(item.id);
      synced += 1;
    } catch (error) {
      failed += 1;
      await markSyncQueueItemFailed(item.id, error);
    }
  }

  return { failed, synced, syncedAt };
}
