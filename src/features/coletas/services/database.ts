import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "fieldops-manager.db";
const DATABASE_VERSION = 1;

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initializedPromise: Promise<void> | null = null;

export function getDatabase() {
  databasePromise ??= SQLite.openDatabaseAsync(DATABASE_NAME);
  return databasePromise;
}

export async function initializeDatabase() {
  initializedPromise ??= migrateDatabase();
  return initializedPromise;
}

async function migrateDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS coletas (
      id TEXT PRIMARY KEY NOT NULL,
      cliente TEXT NOT NULL,
      endereco TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pendente', 'em_rota', 'entregue', 'cancelado')),
      peso_recolhido REAL,
      observacoes TEXT,
      updated_at TEXT NOT NULL,
      synced_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      operation TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      last_error TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_coletas_status ON coletas(status);
    CREATE INDEX IF NOT EXISTS idx_sync_queue_entity ON sync_queue(entity, entity_id);
    CREATE INDEX IF NOT EXISTS idx_sync_queue_created_at ON sync_queue(created_at);
  `);

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
