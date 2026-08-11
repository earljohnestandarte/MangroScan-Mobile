import * as SQLite from "expo-sqlite";
import type {
  ChecklistRecord,
  FieldUser,
  FlightSession,
  MissionPackage,
  RemoteMissionPackage,
  SyncQueueItem,
  SyncStatus,
  UploadRecord,
  ValidationRecord,
} from "../types/domain";
import { shouldPreserveLocalRecord } from "./domainPolicies";

const DATABASE_NAME = "mangroscan-field.db";
const SCHEMA_VERSION = 1;

type SqliteDatabase = SQLite.SQLiteDatabase;

interface JsonRow {
  data_json: string;
}

interface QueueRow {
  id: string;
  entity_type: SyncQueueItem["entityType"];
  entity_local_id: string;
  entity_server_id: string | null;
  operation: SyncQueueItem["operation"];
  payload_json: string;
  dedupe_key: string;
  sync_status: SyncStatus;
  retry_count: number;
  last_error: string | null;
  created_at: string;
  updated_at: string;
  last_synced_at: string | null;
}

let databasePromise: Promise<SqliteDatabase> | null = null;

function now(): string {
  return new Date().toISOString();
}

function parseJson<T>(raw: string): T {
  return JSON.parse(raw) as T;
}

function queueFromRow(row: QueueRow): SyncQueueItem {
  return {
    id: row.id,
    entityType: row.entity_type,
    entityLocalId: row.entity_local_id,
    entityServerId: row.entity_server_id ?? undefined,
    operation: row.operation,
    payload: parseJson<Record<string, unknown>>(row.payload_json),
    dedupeKey: row.dedupe_key,
    syncStatus: row.sync_status,
    retryCount: row.retry_count,
    lastError: row.last_error ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastSyncedAt: row.last_synced_at ?? undefined,
  };
}

async function migrate(database: SqliteDatabase): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS schema_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY NOT NULL,
      data_json TEXT NOT NULL,
      last_authenticated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS mission_packages (
      mission_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      data_json TEXT NOT NULL,
      downloaded_at TEXT NOT NULL,
      server_updated_at TEXT NOT NULL,
      local_updated_at TEXT NOT NULL,
      last_synced_at TEXT,
      sync_status TEXT NOT NULL,
      mission_revision INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (mission_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS flight_sessions (
      flight_id TEXT NOT NULL,
      mission_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      data_json TEXT NOT NULL,
      server_updated_at TEXT NOT NULL,
      local_updated_at TEXT NOT NULL,
      last_synced_at TEXT,
      sync_status TEXT NOT NULL,
      last_sync_error TEXT,
      PRIMARY KEY (flight_id, user_id)
    );
    CREATE INDEX IF NOT EXISTS flight_sessions_mission_idx
      ON flight_sessions(user_id, mission_id);
    CREATE TABLE IF NOT EXISTS checklist_templates (
      template_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      mission_id TEXT NOT NULL,
      data_json TEXT NOT NULL,
      server_updated_at TEXT NOT NULL,
      PRIMARY KEY (template_id, user_id, mission_id)
    );
    CREATE TABLE IF NOT EXISTS checklist_records (
      local_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      server_id TEXT,
      mission_id TEXT NOT NULL,
      flight_session_id TEXT NOT NULL,
      data_json TEXT NOT NULL,
      server_updated_at TEXT,
      local_updated_at TEXT NOT NULL,
      sync_status TEXT NOT NULL,
      last_sync_error TEXT,
      PRIMARY KEY (local_id, user_id)
    );
    CREATE INDEX IF NOT EXISTS checklist_records_mission_idx
      ON checklist_records(user_id, mission_id);
    CREATE TABLE IF NOT EXISTS validation_records (
      local_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      server_id TEXT,
      mission_id TEXT NOT NULL,
      validation_session_id TEXT NOT NULL,
      data_json TEXT NOT NULL,
      server_updated_at TEXT,
      local_updated_at TEXT NOT NULL,
      sync_status TEXT NOT NULL,
      last_sync_error TEXT,
      PRIMARY KEY (local_id, user_id)
    );
    CREATE INDEX IF NOT EXISTS validation_records_mission_idx
      ON validation_records(user_id, mission_id);
    CREATE TABLE IF NOT EXISTS media_records (
      local_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      server_id TEXT,
      mission_id TEXT NOT NULL,
      flight_session_id TEXT NOT NULL,
      data_json TEXT NOT NULL,
      local_uri TEXT NOT NULL,
      persistent_uri TEXT NOT NULL,
      storage_path TEXT,
      sync_status TEXT NOT NULL,
      media_state TEXT NOT NULL,
      progress REAL NOT NULL DEFAULT 0,
      last_sync_error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (local_id, user_id)
    );
    CREATE INDEX IF NOT EXISTS media_records_mission_idx
      ON media_records(user_id, mission_id);
    CREATE TABLE IF NOT EXISTS mutation_queue (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_local_id TEXT NOT NULL,
      entity_server_id TEXT,
      operation TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      dedupe_key TEXT NOT NULL,
      sync_status TEXT NOT NULL,
      retry_count INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      last_synced_at TEXT,
      UNIQUE (user_id, dedupe_key)
    );
    CREATE INDEX IF NOT EXISTS mutation_queue_status_idx
      ON mutation_queue(user_id, sync_status, created_at);
    CREATE TABLE IF NOT EXISTS sync_metadata (
      user_id TEXT PRIMARY KEY NOT NULL,
      last_sync_at TEXT,
      last_sync_error TEXT,
      auto_sync INTEGER NOT NULL DEFAULT 1
    );
    UPDATE mutation_queue
      SET sync_status='pending',last_error='Previous sync was interrupted',updated_at=datetime('now')
      WHERE sync_status='syncing';
    UPDATE checklist_records
      SET sync_status='pending',last_sync_error='Previous sync was interrupted'
      WHERE sync_status='syncing';
    UPDATE flight_sessions
      SET sync_status='pending',last_sync_error='Previous sync was interrupted'
      WHERE sync_status='syncing';
    UPDATE validation_records
      SET sync_status='pending',last_sync_error='Previous sync was interrupted'
      WHERE sync_status='syncing';
    UPDATE media_records
      SET sync_status='pending',media_state='queued',
          last_sync_error='Previous upload was interrupted'
      WHERE sync_status='syncing' OR media_state='uploading';
  `);
  await database.runAsync(
    `INSERT INTO schema_meta(key,value) VALUES('schema_version',?)
     ON CONFLICT(key) DO UPDATE SET value=excluded.value`,
    String(SCHEMA_VERSION)
  );
}

async function getDatabase(): Promise<SqliteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME).then(async (database) => {
      await migrate(database);
      return database;
    });
  }
  return databasePromise;
}

async function enqueueInTransaction(
  database: SqliteDatabase,
  userId: string,
  item: SyncQueueItem
): Promise<void> {
  await database.runAsync(
    `INSERT INTO mutation_queue(
       id,user_id,entity_type,entity_local_id,entity_server_id,operation,
       payload_json,dedupe_key,sync_status,retry_count,last_error,
       created_at,updated_at,last_synced_at
     ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(user_id,dedupe_key) DO UPDATE SET
       entity_server_id=excluded.entity_server_id,
       payload_json=excluded.payload_json,
       sync_status='pending',
       last_error=NULL,
       updated_at=excluded.updated_at`,
    item.id,
    userId,
    item.entityType,
    item.entityLocalId,
    item.entityServerId ?? null,
    item.operation,
    JSON.stringify(item.payload),
    item.dedupeKey,
    item.syncStatus,
    item.retryCount,
    item.lastError ?? null,
    item.createdAt,
    item.updatedAt,
    item.lastSyncedAt ?? null
  );
}

export const offlineDatabase = {
  async initialize(): Promise<void> {
    await getDatabase();
  },

  async cacheProfile(profile: FieldUser): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `INSERT INTO profiles(user_id,data_json,last_authenticated_at) VALUES(?,?,?)
       ON CONFLICT(user_id) DO UPDATE SET
       data_json=excluded.data_json,last_authenticated_at=excluded.last_authenticated_at`,
      profile.id,
      JSON.stringify(profile),
      now()
    );
  },

  async getCachedProfile(userId?: string): Promise<FieldUser | null> {
    const database = await getDatabase();
    const row = userId
      ? await database.getFirstAsync<JsonRow>(
        "SELECT data_json FROM profiles WHERE user_id=?",
        userId
      )
      : await database.getFirstAsync<JsonRow>(
        "SELECT data_json FROM profiles ORDER BY last_authenticated_at DESC LIMIT 1"
      );
    return row ? parseJson<FieldUser>(row.data_json) : null;
  },

  async removeCachedProfile(userId: string): Promise<void> {
    const database = await getDatabase();
    await database.runAsync("DELETE FROM profiles WHERE user_id=?", userId);
  },

  async hasDownloadedMissions(userId: string): Promise<boolean> {
    const database = await getDatabase();
    const row = await database.getFirstAsync<{ count: number }>(
      "SELECT count(*) AS count FROM mission_packages WHERE user_id=?",
      userId
    );
    return Number(row?.count ?? 0) > 0;
  },

  async downloadMissionPackage(userId: string, remote: RemoteMissionPackage): Promise<void> {
    const database = await getDatabase();
    const timestamp = now();
    const packageToPersist: MissionPackage = {
      mission: {
        ...remote.mission,
        offlineAvailable: true,
        downloadedAt: timestamp,
        lastSyncedAt: timestamp,
      },
      flights: remote.flights,
      checklistTemplates: remote.checklistTemplates,
      checklists: remote.checklists,
      validationSessions: remote.validationSessions,
      species: remote.species,
    };
    await database.withTransactionAsync(async () => {
      const transaction = database;
      await transaction.runAsync(
        `INSERT INTO mission_packages(
          mission_id,user_id,data_json,downloaded_at,server_updated_at,
          local_updated_at,last_synced_at,sync_status,mission_revision
        ) VALUES(?,?,?,?,?,?,?,?,?)
        ON CONFLICT(mission_id,user_id) DO UPDATE SET
          data_json=excluded.data_json,
          server_updated_at=excluded.server_updated_at,
          local_updated_at=excluded.local_updated_at,
          last_synced_at=excluded.last_synced_at,
          sync_status='synced',
          mission_revision=excluded.mission_revision`,
        remote.mission.id,
        userId,
        JSON.stringify(packageToPersist),
        packageToPersist.mission.downloadedAt ?? timestamp,
        remote.mission.serverUpdatedAt,
        timestamp,
        timestamp,
        "synced",
        remote.mission.missionRevision
      );
      for (const flight of remote.flights) {
        const existing = await transaction.getFirstAsync<{ sync_status: SyncStatus }>(
          "SELECT sync_status FROM flight_sessions WHERE flight_id=? AND user_id=?",
          flight.id,
          userId
        );
        if (existing && shouldPreserveLocalRecord(existing.sync_status)) continue;
        await transaction.runAsync(
          `INSERT INTO flight_sessions(
            flight_id,mission_id,user_id,data_json,server_updated_at,
            local_updated_at,last_synced_at,sync_status,last_sync_error
          ) VALUES(?,?,?,?,?,?,?,?,NULL)
          ON CONFLICT(flight_id,user_id) DO UPDATE SET
            data_json=excluded.data_json,
            server_updated_at=excluded.server_updated_at,
            local_updated_at=excluded.local_updated_at,
            last_synced_at=excluded.last_synced_at,
            sync_status='synced',
            last_sync_error=NULL`,
          flight.id,
          flight.missionId,
          userId,
          JSON.stringify({ ...flight, syncStatus: "synced", lastSyncedAt: timestamp }),
          flight.serverUpdatedAt,
          timestamp,
          timestamp,
          "synced"
        );
      }
      for (const template of remote.checklistTemplates) {
        await transaction.runAsync(
          `INSERT INTO checklist_templates(
            template_id,user_id,mission_id,data_json,server_updated_at
          ) VALUES(?,?,?,?,?)
          ON CONFLICT(template_id,user_id,mission_id) DO UPDATE SET
            data_json=excluded.data_json,server_updated_at=excluded.server_updated_at`,
          template.id,
          userId,
          remote.mission.id,
          JSON.stringify(template),
          template.updatedAt
        );
      }
      for (const checklist of remote.checklists) {
        const existing = await transaction.getFirstAsync<{ sync_status: SyncStatus }>(
          "SELECT sync_status FROM checklist_records WHERE local_id=? AND user_id=?",
          checklist.localId,
          userId
        );
        if (existing && shouldPreserveLocalRecord(existing.sync_status)) continue;
        await transaction.runAsync(
          `INSERT INTO checklist_records(
            local_id,user_id,server_id,mission_id,flight_session_id,data_json,
            server_updated_at,local_updated_at,sync_status,last_sync_error
          ) VALUES(?,?,?,?,?,?,?,?,?,NULL)
          ON CONFLICT(local_id,user_id) DO UPDATE SET
            server_id=excluded.server_id,data_json=excluded.data_json,
            server_updated_at=excluded.server_updated_at,
            local_updated_at=excluded.local_updated_at,sync_status='synced',
            last_sync_error=NULL`,
          checklist.localId,
          userId,
          checklist.serverId ?? null,
          checklist.missionId,
          checklist.flightSessionId,
          JSON.stringify(checklist),
          checklist.serverUpdatedAt ?? null,
          timestamp,
          "synced"
        );
      }
    });
  },

  async listDownloadedPackages(userId: string): Promise<MissionPackage[]> {
    const database = await getDatabase();
    const packageRows = await database.getAllAsync<JsonRow>(
      "SELECT data_json FROM mission_packages WHERE user_id=? ORDER BY downloaded_at DESC",
      userId
    );
    const packages = packageRows.map((row) => parseJson<MissionPackage>(row.data_json));
    const flights = await this.listFlights(userId);
    const checklists = await this.listChecklists(userId);
    const validations = await this.listValidations(userId);
    return packages.map((item) => ({
      ...item,
      mission: { ...item.mission, offlineAvailable: true },
      flights: flights.filter((flight) => flight.missionId === item.mission.id),
      checklists: checklists.filter((record) => record.missionId === item.mission.id),
      validationSessions: item.validationSessions,
      species: item.species,
    })).map((item) => ({
      ...item,
      // Validation drafts are stored separately and exposed by listValidations.
      mission: {
        ...item.mission,
        localUpdatedAt: validations
          .filter((record) => record.missionId === item.mission.id)
          .map((record) => record.updatedAt)
          .sort()
          .at(-1) ?? item.mission.localUpdatedAt,
      },
    }));
  },

  async listFlights(userId: string): Promise<FlightSession[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<JsonRow>(
      "SELECT data_json FROM flight_sessions WHERE user_id=? ORDER BY local_updated_at DESC",
      userId
    );
    return rows.map((row) => parseJson<FlightSession>(row.data_json));
  },

  async listChecklists(userId: string): Promise<ChecklistRecord[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<JsonRow>(
      "SELECT data_json FROM checklist_records WHERE user_id=? ORDER BY local_updated_at DESC",
      userId
    );
    return rows.map((row) => parseJson<ChecklistRecord>(row.data_json));
  },

  async listUploads(userId: string): Promise<UploadRecord[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<JsonRow>(
      "SELECT data_json FROM media_records WHERE user_id=? ORDER BY created_at DESC",
      userId
    );
    return rows.map((row) => parseJson<UploadRecord>(row.data_json));
  },

  async listValidations(userId: string): Promise<ValidationRecord[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<JsonRow>(
      "SELECT data_json FROM validation_records WHERE user_id=? ORDER BY local_updated_at DESC",
      userId
    );
    return rows.map((row) => parseJson<ValidationRecord>(row.data_json));
  },

  async listQueue(userId: string): Promise<SyncQueueItem[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<QueueRow>(
      `SELECT * FROM mutation_queue WHERE user_id=?
       ORDER BY CASE sync_status
         WHEN 'conflict' THEN 0 WHEN 'failed' THEN 1
         WHEN 'pending' THEN 2 WHEN 'syncing' THEN 3 ELSE 4 END,
       created_at`,
      userId
    );
    return rows.map(queueFromRow);
  },

  async saveChecklist(userId: string, record: ChecklistRecord, queue: SyncQueueItem): Promise<void> {
    const database = await getDatabase();
    await database.withTransactionAsync(async () => {
      const transaction = database;
      await transaction.runAsync(
        `INSERT INTO checklist_records(
          local_id,user_id,server_id,mission_id,flight_session_id,data_json,
          server_updated_at,local_updated_at,sync_status,last_sync_error
        ) VALUES(?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(local_id,user_id) DO UPDATE SET
          server_id=excluded.server_id,data_json=excluded.data_json,
          server_updated_at=excluded.server_updated_at,
          local_updated_at=excluded.local_updated_at,
          sync_status=excluded.sync_status,last_sync_error=excluded.last_sync_error`,
        record.localId,
        userId,
        record.serverId ?? null,
        record.missionId,
        record.flightSessionId,
        JSON.stringify(record),
        record.serverUpdatedAt ?? null,
        record.updatedAt,
        record.syncStatus,
        record.lastSyncError ?? null
      );
      await enqueueInTransaction(transaction, userId, queue);
    });
  },

  async saveFlightUpdate(
    userId: string,
    current: FlightSession,
    patch: Partial<FlightSession>,
    queue: SyncQueueItem
  ): Promise<FlightSession> {
    const database = await getDatabase();
    const updated: FlightSession = {
      ...current,
      ...patch,
      syncStatus: "pending",
      localUpdatedAt: now(),
      lastSyncError: undefined,
    };
    await database.withTransactionAsync(async () => {
      const transaction = database;
      await transaction.runAsync(
        `UPDATE flight_sessions SET data_json=?,local_updated_at=?,
         sync_status='pending',last_sync_error=NULL
         WHERE flight_id=? AND user_id=?`,
        JSON.stringify(updated),
        updated.localUpdatedAt ?? now(),
        updated.id,
        userId
      );
      await enqueueInTransaction(transaction, userId, queue);
    });
    return updated;
  },

  async saveUpload(userId: string, record: UploadRecord, queue: SyncQueueItem): Promise<void> {
    const database = await getDatabase();
    await database.withTransactionAsync(async () => {
      const transaction = database;
      await transaction.runAsync(
        `INSERT INTO media_records(
          local_id,user_id,server_id,mission_id,flight_session_id,data_json,
          local_uri,persistent_uri,storage_path,sync_status,media_state,
          progress,last_sync_error,created_at,updated_at
        ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(local_id,user_id) DO UPDATE SET
          server_id=excluded.server_id,data_json=excluded.data_json,
          persistent_uri=excluded.persistent_uri,storage_path=excluded.storage_path,
          sync_status=excluded.sync_status,media_state=excluded.media_state,
          progress=excluded.progress,last_sync_error=excluded.last_sync_error,
          updated_at=excluded.updated_at`,
        record.localId,
        userId,
        record.serverId ?? null,
        record.missionId,
        record.flightSessionId,
        JSON.stringify(record),
        record.localUri,
        record.persistentUri,
        record.storagePath ?? null,
        record.syncStatus,
        record.mediaState,
        record.progress,
        record.errorMessage ?? null,
        record.createdAt,
        record.updatedAt
      );
      await enqueueInTransaction(transaction, userId, queue);
    });
  },

  async saveValidation(
    userId: string,
    record: ValidationRecord,
    queue: SyncQueueItem
  ): Promise<void> {
    const database = await getDatabase();
    await database.withTransactionAsync(async () => {
      const transaction = database;
      await transaction.runAsync(
        `INSERT INTO validation_records(
          local_id,user_id,server_id,mission_id,validation_session_id,data_json,
          server_updated_at,local_updated_at,sync_status,last_sync_error
        ) VALUES(?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(local_id,user_id) DO UPDATE SET
          server_id=excluded.server_id,data_json=excluded.data_json,
          server_updated_at=excluded.server_updated_at,
          local_updated_at=excluded.local_updated_at,
          sync_status=excluded.sync_status,last_sync_error=excluded.last_sync_error`,
        record.localId,
        userId,
        record.serverId ?? null,
        record.missionId,
        record.validationSessionId,
        JSON.stringify(record),
        record.serverUpdatedAt ?? null,
        record.updatedAt,
        record.syncStatus,
        record.lastSyncError ?? null
      );
      await enqueueInTransaction(transaction, userId, queue);
    });
  },

  async updateQueueItem(
    userId: string,
    itemId: string,
    patch: {
      status: SyncStatus;
      lastError?: string;
      incrementRetry?: boolean;
      lastSyncedAt?: string;
    }
  ): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `UPDATE mutation_queue SET sync_status=?,last_error=?,
       retry_count=retry_count+?,updated_at=?,last_synced_at=?
       WHERE id=? AND user_id=?`,
      patch.status,
      patch.lastError ?? null,
      patch.incrementRetry ? 1 : 0,
      now(),
      patch.lastSyncedAt ?? null,
      itemId,
      userId
    );
  },

  async markEntitySynced(
    userId: string,
    entityType: SyncQueueItem["entityType"],
    localId: string,
    serverId?: string,
    serverUpdatedAt?: string,
    lifecycle?: {
      mediaState?: UploadRecord["mediaState"];
      readinessBlockCode?: string;
      readinessBlockMessage?: string;
    }
  ): Promise<void> {
    const database = await getDatabase();
    const timestamp = now();
    if (entityType === "checklist") {
      const row = await database.getFirstAsync<JsonRow>(
        "SELECT data_json FROM checklist_records WHERE local_id=? AND user_id=?",
        localId,
        userId
      );
      if (!row) return;
      const value = parseJson<ChecklistRecord>(row.data_json);
      const updated = {
        ...value,
        serverId: serverId ?? value.serverId,
        serverUpdatedAt: serverUpdatedAt ?? value.serverUpdatedAt,
        syncStatus: "synced" as const,
        lastSyncError: undefined,
      };
      await database.runAsync(
        `UPDATE checklist_records SET server_id=?,data_json=?,server_updated_at=?,
         local_updated_at=?,sync_status='synced',last_sync_error=NULL
         WHERE local_id=? AND user_id=?`,
        updated.serverId ?? null,
        JSON.stringify(updated),
        updated.serverUpdatedAt ?? null,
        timestamp,
        localId,
        userId
      );
    } else if (entityType === "flight_session") {
      const row = await database.getFirstAsync<JsonRow>(
        "SELECT data_json FROM flight_sessions WHERE flight_id=? AND user_id=?",
        localId,
        userId
      );
      if (!row) return;
      const value = parseJson<FlightSession>(row.data_json);
      const updated = {
        ...value,
        serverUpdatedAt: serverUpdatedAt ?? value.serverUpdatedAt,
        syncStatus: "synced" as const,
        lastSyncedAt: timestamp,
        lastSyncError: undefined,
      };
      await database.runAsync(
        `UPDATE flight_sessions SET data_json=?,server_updated_at=?,
         local_updated_at=?,last_synced_at=?,sync_status='synced',last_sync_error=NULL
         WHERE flight_id=? AND user_id=?`,
        JSON.stringify(updated),
        updated.serverUpdatedAt,
        timestamp,
        timestamp,
        localId,
        userId
      );
    } else if (entityType === "media") {
      const row = await database.getFirstAsync<JsonRow>(
        "SELECT data_json FROM media_records WHERE local_id=? AND user_id=?",
        localId,
        userId
      );
      if (!row) return;
      const value = parseJson<UploadRecord>(row.data_json);
      const updated = {
        ...value,
        serverId: serverId ?? value.serverId,
        progress: 100,
        mediaState: lifecycle?.mediaState ?? "uploaded",
        readinessBlockCode: lifecycle?.readinessBlockCode,
        readinessBlockMessage: lifecycle?.readinessBlockMessage,
        syncStatus: "synced" as const,
        errorMessage: undefined,
        updatedAt: timestamp,
      };
      await database.runAsync(
        `UPDATE media_records SET server_id=?,data_json=?,sync_status='synced',
         media_state=?,progress=100,last_sync_error=NULL,
         updated_at=? WHERE local_id=? AND user_id=?`,
        updated.serverId ?? null,
        JSON.stringify(updated),
        updated.mediaState,
        timestamp,
        localId,
        userId
      );
    } else if (entityType === "validation_record") {
      const row = await database.getFirstAsync<JsonRow>(
        "SELECT data_json FROM validation_records WHERE local_id=? AND user_id=?",
        localId,
        userId
      );
      if (!row) return;
      const value = parseJson<ValidationRecord>(row.data_json);
      const updated = {
        ...value,
        serverId: serverId ?? value.serverId,
        serverUpdatedAt: serverUpdatedAt ?? value.serverUpdatedAt,
        syncStatus: "synced" as const,
        lastSyncError: undefined,
      };
      await database.runAsync(
        `UPDATE validation_records SET server_id=?,data_json=?,server_updated_at=?,
         local_updated_at=?,sync_status='synced',last_sync_error=NULL
         WHERE local_id=? AND user_id=?`,
        updated.serverId ?? null,
        JSON.stringify(updated),
        updated.serverUpdatedAt ?? null,
        timestamp,
        localId,
        userId
      );
    }
  },

  async markEntityFailed(
    userId: string,
    entityType: SyncQueueItem["entityType"],
    localId: string,
    status: "failed" | "conflict",
    message: string
  ): Promise<void> {
    const database = await getDatabase();
    const table = entityType === "checklist"
      ? "checklist_records"
      : entityType === "flight_session"
        ? "flight_sessions"
        : entityType === "media"
          ? "media_records"
          : "validation_records";
    const key = entityType === "flight_session" ? "flight_id" : "local_id";
    const row = await database.getFirstAsync<JsonRow>(
      `SELECT data_json FROM ${table} WHERE ${key}=? AND user_id=?`,
      localId,
      userId
    );
    if (!row) return;
    const value = parseJson<Record<string, unknown>>(row.data_json);
    const updated = {
      ...value,
      syncStatus: status,
      ...(entityType === "media"
        ? { mediaState: "upload_failed", errorMessage: message }
        : { lastSyncError: message }),
    };
    await database.runAsync(
      `UPDATE ${table} SET data_json=?,sync_status=?,last_sync_error=?${
        entityType === "media" ? ",media_state='upload_failed'" : ""
      } WHERE ${key}=? AND user_id=?`,
      JSON.stringify(updated),
      status,
      message,
      localId,
      userId
    );
  },

  async updateUploadProgress(
    userId: string,
    localId: string,
    progress: number,
    mediaState: UploadRecord["mediaState"],
    storagePath?: string
  ): Promise<void> {
    const database = await getDatabase();
    const row = await database.getFirstAsync<JsonRow>(
      "SELECT data_json FROM media_records WHERE local_id=? AND user_id=?",
      localId,
      userId
    );
    if (!row) return;
    const value = parseJson<UploadRecord>(row.data_json);
    const updated = {
      ...value,
      progress,
      mediaState,
      storagePath: storagePath ?? value.storagePath,
      updatedAt: now(),
    };
    await database.runAsync(
      `UPDATE media_records SET data_json=?,progress=?,media_state=?,
       storage_path=?,updated_at=? WHERE local_id=? AND user_id=?`,
      JSON.stringify(updated),
      progress,
      mediaState,
      updated.storagePath ?? null,
      updated.updatedAt,
      localId,
      userId
    );
  },

  async retryFailed(userId: string): Promise<void> {
    const database = await getDatabase();
    await database.withTransactionAsync(async () => {
      const transaction = database;
      await transaction.runAsync(
        `UPDATE mutation_queue SET sync_status='pending',last_error=NULL,updated_at=?
         WHERE user_id=? AND sync_status='failed'`,
        now(),
        userId
      );
      for (const table of ["checklist_records", "flight_sessions", "validation_records"]) {
        await transaction.runAsync(
          `UPDATE ${table} SET sync_status='pending',last_sync_error=NULL
           WHERE user_id=? AND sync_status='failed'`,
          userId
        );
      }
      await transaction.runAsync(
        `UPDATE media_records SET sync_status='pending',media_state='queued',
         last_sync_error=NULL WHERE user_id=? AND sync_status='failed'`,
        userId
      );
    });
  },

  async removeUpload(userId: string, localId: string): Promise<UploadRecord | null> {
    const database = await getDatabase();
    const row = await database.getFirstAsync<JsonRow>(
      "SELECT data_json FROM media_records WHERE local_id=? AND user_id=?",
      localId,
      userId
    );
    if (!row) return null;
    const record = parseJson<UploadRecord>(row.data_json);
    if (record.syncStatus === "syncing") throw new Error("Wait for the current upload attempt to finish.");
    await database.withTransactionAsync(async () => {
      const transaction = database;
      await transaction.runAsync(
        "DELETE FROM mutation_queue WHERE user_id=? AND entity_type='media' AND entity_local_id=?",
        userId,
        localId
      );
      await transaction.runAsync(
        "DELETE FROM media_records WHERE user_id=? AND local_id=?",
        userId,
        localId
      );
    });
    return record;
  },

  async removeMissionDownload(userId: string, missionId: string): Promise<void> {
    const database = await getDatabase();
    const pending = await database.getFirstAsync<{ count: number }>(
      `SELECT count(*) AS count FROM mutation_queue
       WHERE user_id=? AND sync_status<>'synced'
       AND entity_local_id IN (
         SELECT local_id FROM checklist_records WHERE user_id=? AND mission_id=?
         UNION SELECT flight_id FROM flight_sessions WHERE user_id=? AND mission_id=?
         UNION SELECT local_id FROM media_records WHERE user_id=? AND mission_id=?
         UNION SELECT local_id FROM validation_records WHERE user_id=? AND mission_id=?
       )`,
      userId,
      userId,
      missionId,
      userId,
      missionId,
      userId,
      missionId,
      userId,
      missionId
    );
    if (Number(pending?.count ?? 0) > 0) {
      throw new Error("Synchronize or remove pending field work before deleting this mission download.");
    }
    await database.withTransactionAsync(async () => {
      const transaction = database;
      await transaction.runAsync(
        `DELETE FROM mutation_queue
         WHERE user_id=? AND entity_local_id IN (
           SELECT local_id FROM checklist_records WHERE user_id=? AND mission_id=?
           UNION SELECT flight_id FROM flight_sessions WHERE user_id=? AND mission_id=?
           UNION SELECT local_id FROM validation_records WHERE user_id=? AND mission_id=?
         )`,
        userId,
        userId,
        missionId,
        userId,
        missionId,
        userId,
        missionId
      );
      await transaction.runAsync("DELETE FROM mission_packages WHERE user_id=? AND mission_id=?", userId, missionId);
      await transaction.runAsync("DELETE FROM flight_sessions WHERE user_id=? AND mission_id=?", userId, missionId);
      await transaction.runAsync("DELETE FROM checklist_templates WHERE user_id=? AND mission_id=?", userId, missionId);
      await transaction.runAsync("DELETE FROM checklist_records WHERE user_id=? AND mission_id=?", userId, missionId);
      await transaction.runAsync("DELETE FROM validation_records WHERE user_id=? AND mission_id=?", userId, missionId);
    });
  },

  async getSyncMetadata(userId: string): Promise<{
    autoSync: boolean;
    lastSyncAt?: string;
    lastSyncError?: string;
  }> {
    const database = await getDatabase();
    const row = await database.getFirstAsync<{
      auto_sync: number;
      last_sync_at: string | null;
      last_sync_error: string | null;
    }>("SELECT * FROM sync_metadata WHERE user_id=?", userId);
    return {
      autoSync: row ? Boolean(row.auto_sync) : true,
      lastSyncAt: row?.last_sync_at ?? undefined,
      lastSyncError: row?.last_sync_error ?? undefined,
    };
  },

  async saveSyncMetadata(
    userId: string,
    input: { lastSyncAt?: string; lastSyncError?: string; autoSync?: boolean }
  ): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `INSERT INTO sync_metadata(user_id,last_sync_at,last_sync_error,auto_sync)
       VALUES(?,?,?,?)
       ON CONFLICT(user_id) DO UPDATE SET
       last_sync_at=coalesce(excluded.last_sync_at,sync_metadata.last_sync_at),
       last_sync_error=excluded.last_sync_error,
       auto_sync=excluded.auto_sync`,
      userId,
      input.lastSyncAt ?? null,
      input.lastSyncError ?? null,
      input.autoSync === false ? 0 : 1
    );
  },
};

export type OfflineDatabase = typeof offlineDatabase;
