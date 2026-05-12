import type { SQLiteDatabase } from "expo-sqlite";
import { getDatabase, initializeDatabase } from "./database";
import type {
  Coleta,
  ColetaStatus,
  FinalizacaoColetaPayload,
  SyncQueueItem,
  SyncOperation
} from "../types/coleta";

type ColetaRow = {
  id: string;
  cliente: string;
  endereco: string;
  status: ColetaStatus;
  peso_recolhido: number | null;
  observacoes: string | null;
  updated_at: string;
  synced_at: string | null;
};

type SyncQueueRow = {
  id: number;
  entity: "coleta";
  entity_id: string;
  operation: SyncOperation;
  payload: string;
  created_at: string;
  attempts: number;
  last_error: string | null;
};

const toColeta = (row: ColetaRow): Coleta => ({
  id: row.id,
  cliente: row.cliente,
  endereco: row.endereco,
  status: row.status,
  pesoRecolhido: row.peso_recolhido,
  observacoes: row.observacoes,
  updatedAt: row.updated_at,
  syncedAt: row.synced_at
});

const toQueueItem = (row: SyncQueueRow): SyncQueueItem => ({
  id: row.id,
  entity: row.entity,
  entityId: row.entity_id,
  operation: row.operation,
  payload: row.payload,
  createdAt: row.created_at,
  attempts: row.attempts,
  lastError: row.last_error
});

const upsertColetaSql = `
  INSERT INTO coletas (
    id,
    cliente,
    endereco,
    status,
    peso_recolhido,
    observacoes,
    updated_at,
    synced_at
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    cliente = excluded.cliente,
    endereco = excluded.endereco,
    status = excluded.status,
    peso_recolhido = excluded.peso_recolhido,
    observacoes = excluded.observacoes,
    updated_at = excluded.updated_at,
    synced_at = excluded.synced_at;
`;

export async function getAllColetas() {
  await initializeDatabase();
  const db = await getDatabase();
  const rows = await db.getAllAsync<ColetaRow>(
    "SELECT * FROM coletas ORDER BY updated_at DESC"
  );

  return rows.map(toColeta);
}

export async function getColetaById(coletaId: string) {
  await initializeDatabase();
  const db = await getDatabase();
  const row = await db.getFirstAsync<ColetaRow>(
    "SELECT * FROM coletas WHERE id = ? LIMIT 1",
    coletaId
  );

  return row ? toColeta(row) : null;
}

export async function upsertColetas(coletas: Coleta[]) {
  await initializeDatabase();
  const db = await getDatabase();

  await db.withExclusiveTransactionAsync(async (transaction) => {
    for (const coleta of coletas) {
      await upsertColeta(transaction, coleta);
    }
  });
}

async function upsertColeta(db: SQLiteDatabase, coleta: Coleta) {
  await db.runAsync(
    upsertColetaSql,
    coleta.id,
    coleta.cliente,
    coleta.endereco,
    coleta.status,
    coleta.pesoRecolhido,
    coleta.observacoes,
    coleta.updatedAt,
    coleta.syncedAt
  );
}

export async function saveFinalizacaoLocal(
  coletaId: string,
  payload: FinalizacaoColetaPayload,
  syncedAt: string | null
) {
  await initializeDatabase();
  const db = await getDatabase();
  const updatedAt = new Date().toISOString();

  await db.runAsync(
    `
      UPDATE coletas
      SET status = ?,
          peso_recolhido = ?,
          observacoes = ?,
          updated_at = ?,
          synced_at = ?
      WHERE id = ?;
    `,
    payload.status,
    payload.pesoRecolhido,
    payload.observacoes,
    updatedAt,
    syncedAt,
    coletaId
  );

  const updatedColeta = await getColetaById(coletaId);

  if (!updatedColeta) {
    throw new Error("Coleta nao encontrada no SQLite local.");
  }

  return updatedColeta;
}

export async function enqueueColetaFinalizacao(
  coletaId: string,
  payload: FinalizacaoColetaPayload
) {
  await initializeDatabase();
  const db = await getDatabase();

  await db.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.runAsync(
      `
        DELETE FROM sync_queue
        WHERE entity = 'coleta'
          AND entity_id = ?
          AND operation = 'finalizar_coleta';
      `,
      coletaId
    );

    await transaction.runAsync(
      `
        INSERT INTO sync_queue (
          entity,
          entity_id,
          operation,
          payload,
          created_at,
          attempts,
          last_error
        )
        VALUES ('coleta', ?, 'finalizar_coleta', ?, ?, 0, NULL);
      `,
      coletaId,
      JSON.stringify(payload),
      new Date().toISOString()
    );
  });
}

export async function getPendingSyncQueue() {
  await initializeDatabase();
  const db = await getDatabase();
  const rows = await db.getAllAsync<SyncQueueRow>(
    "SELECT * FROM sync_queue ORDER BY created_at ASC"
  );

  return rows.map(toQueueItem);
}

export async function getPendingSyncCount() {
  await initializeDatabase();
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) AS total FROM sync_queue"
  );

  return row?.total ?? 0;
}

export async function markColetaAsSynced(coletaId: string, syncedAt: string) {
  await initializeDatabase();
  const db = await getDatabase();

  await db.runAsync(
    "UPDATE coletas SET synced_at = ?, updated_at = ? WHERE id = ?",
    syncedAt,
    syncedAt,
    coletaId
  );
}

export async function deleteSyncQueueItem(queueItemId: number) {
  await initializeDatabase();
  const db = await getDatabase();
  await db.runAsync("DELETE FROM sync_queue WHERE id = ?", queueItemId);
}

export async function markSyncQueueItemFailed(queueItemId: number, error: unknown) {
  await initializeDatabase();
  const db = await getDatabase();
  const message = error instanceof Error ? error.message : "Erro desconhecido";

  await db.runAsync(
    `
      UPDATE sync_queue
      SET attempts = attempts + 1,
          last_error = ?
      WHERE id = ?;
    `,
    message,
    queueItemId
  );
}
