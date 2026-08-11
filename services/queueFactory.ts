import * as Crypto from "expo-crypto";
import type {
  EntityType,
  OperationType,
  SyncQueueItem,
} from "../types/domain";

export function createMutation(
  entityType: EntityType,
  entityLocalId: string,
  operation: OperationType,
  payload: Record<string, unknown>,
  entityServerId?: string
): SyncQueueItem {
  const timestamp = new Date().toISOString();
  return {
    id: Crypto.randomUUID(),
    entityType,
    entityLocalId,
    entityServerId,
    operation,
    payload,
    dedupeKey: `${entityType}:${entityLocalId}`,
    syncStatus: "pending",
    retryCount: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}
