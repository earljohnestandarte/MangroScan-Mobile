import * as Network from "expo-network";
import { router } from "expo-router";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import { deletePersistentFile } from "../services/fileStorageService";
import { queuedMediaMessage, syncFeedback } from "../services/fieldFeedback";
import { shouldAutoStartFromChecklist, shouldTriggerReconnectSync } from "../services/domainPolicies";
import { missionRepository } from "../services/missionRepository";
import { offlineDatabase } from "../services/offlineDatabase";
import { createMutation } from "../services/queueFactory";
import { synchronize } from "../services/syncEngine";
import type {
  AppSettings,
  ChecklistRecord,
  ChecklistTemplate,
  FlightSession,
  Mission,
  MissionPackage,
  RemoteMissionPackage,
  SpeciesReference,
  SyncQueueItem,
  UploadRecord,
  ValidationRecord,
  ValidationSessionOption,
} from "../types/domain";
import { useAuth } from "./AuthContext";
import { useFeedback } from "./FeedbackContext";

interface FieldAppState {
  online: boolean;
  loading: boolean;
  error: string;
  missions: Mission[];
  availableMissions: Mission[];
  flights: FlightSession[];
  checklistTemplates: ChecklistTemplate[];
  checklists: ChecklistRecord[];
  uploads: UploadRecord[];
  validations: ValidationRecord[];
  validationSessions: ValidationSessionOption[];
  species: SpeciesReference[];
  outbox: SyncQueueItem[];
  settings: AppSettings;
  selectedMissionId: string;
  downloadingMissionId: string;
  setSelectedMissionId: (id: string) => void;
  refresh: () => Promise<void>;
  downloadMission: (id: string) => Promise<void>;
  removeMission: (id: string) => Promise<void>;
  saveChecklist: (record: ChecklistRecord) => Promise<void>;
  updateFlight: (id: string, patch: Partial<FlightSession>) => Promise<void>;
  addUpload: (record: UploadRecord) => Promise<void>;
  removeUpload: (id: string) => Promise<void>;
  addValidation: (record: ValidationRecord) => Promise<void>;
  retryFailed: () => Promise<void>;
  syncNow: () => Promise<void>;
  clearDrafts: () => Promise<void>;
}

const FieldAppContext = createContext<FieldAppState | undefined>(undefined);

function isOnline(state: Network.NetworkState): boolean {
  return Boolean(state.isConnected && state.isInternetReachable !== false);
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : "The field workspace could not be loaded.";
}

export function FieldAppProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { notify } = useFeedback();
  const [online, setOnline] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [packages, setPackages] = useState<MissionPackage[]>([]);
  const [remotePackages, setRemotePackages] = useState<RemoteMissionPackage[]>([]);
  const [uploads, setUploads] = useState<UploadRecord[]>([]);
  const [validations, setValidations] = useState<ValidationRecord[]>([]);
  const [outbox, setOutbox] = useState<SyncQueueItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    autoSync: true,
    storageUsageLabel: "0 MB",
    syncInProgress: false,
  });
  const [selectedMissionId, setSelectedMissionId] = useState("");
  const [downloadingMissionId, setDownloadingMissionId] = useState("");
  const mounted = useRef(true);
  const onlineRef = useRef(online);
  const connectivityReady = useRef(false);
  const syncInFlight = useRef<Promise<void> | null>(null);

  const loadLocal = useCallback(async () => {
    if (!user) return undefined;
    const [localPackages, localUploads, localValidations, localQueue, metadata] =
      await Promise.all([
        offlineDatabase.listDownloadedPackages(user.id),
        offlineDatabase.listUploads(user.id),
        offlineDatabase.listValidations(user.id),
        offlineDatabase.listQueue(user.id),
        offlineDatabase.getSyncMetadata(user.id),
      ]);
    if (!mounted.current) return;
    setPackages(localPackages);
    setUploads(localUploads);
    setValidations(localValidations);
    setOutbox(localQueue);
    const bytes = localUploads.reduce((total, item) => total + item.fileSizeBytes, 0);
    setSettings((current) => ({
      ...current,
      autoSync: metadata.autoSync,
      lastSyncAt: metadata.lastSyncAt,
      lastSyncError: metadata.lastSyncError,
      storageUsageLabel: `${(bytes / 1024 / 1024).toFixed(1)} MB`,
    }));
    setSelectedMissionId((current) =>
      current && localPackages.some((item) => item.mission.id === current)
        ? current
        : localPackages[0]?.mission.id ?? ""
    );
    return { localPackages, localUploads, localQueue };
  }, [user]);

  const loadRemote = useCallback(async () => {
    if (!user || !onlineRef.current) return;
    const values = await missionRepository.listAssignedPackages();
    if (mounted.current) setRemotePackages(values);
  }, [user]);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      await loadLocal();
      if (onlineRef.current) await loadRemote();
    } catch (loadError) {
      const detail = message(loadError);
      setError(detail);
      notify({
        dedupeKey: "mission-refresh-failed",
        message: detail,
        title: "Mission refresh failed",
        tone: "error",
      });
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [loadLocal, loadRemote, notify, user]);

  const syncNow = useCallback((): Promise<void> => {
    if (!user) return Promise.resolve();
    if (syncInFlight.current) return syncInFlight.current;
    if (!onlineRef.current) {
      const detail = "No usable network connection. Your work remains safely queued.";
      setError(detail);
      notify({
        dedupeKey: "sync-offline",
        message: "Saved field work will synchronize when a connection is available.",
        title: "Still working offline",
        tone: "warning",
      });
      return Promise.resolve();
    }

    const task = (async () => {
      setSettings((value) => ({ ...value, syncInProgress: true, lastSyncError: undefined }));
      setOutbox((items) => items.map((item) =>
        item.syncStatus === "pending" || item.syncStatus === "failed"
          ? { ...item, syncStatus: "syncing" }
          : item
      ));
      setUploads((items) => items.map((item) =>
        item.syncStatus === "pending" || item.syncStatus === "failed"
          ? { ...item, syncStatus: "syncing", mediaState: "uploading" }
          : item
      ));
      setError("");

      try {
        const uploadsBefore = await offlineDatabase.listUploads(user.id);
        const summary = await synchronize(user);
        const local = await loadLocal();
        await loadRemote();
        const uploadsAfter = local?.localUploads ?? [];
        const previousById = new Map(uploadsBefore.map((item) => [item.localId, item]));
        const newlyUploaded = uploadsAfter.filter((item) =>
          item.syncStatus === "synced" && previousById.get(item.localId)?.syncStatus !== "synced"
        );
        const newlyFailed = uploadsAfter.filter((item) =>
          item.syncStatus === "failed" && previousById.get(item.localId)?.syncStatus !== "failed"
        );

        if (newlyUploaded.length) {
          notify({
            dedupeKey: `uploads-confirmed:${summary.completedAt}`,
            message: `${newlyUploaded.length} media ${newlyUploaded.length === 1 ? "item is" : "items are"} confirmed in Supabase.`,
            title: "Media uploaded",
            tone: "success",
          });
        }
        if (newlyFailed.length) {
          notify({
            action: { label: "Open uploads", onPress: () => router.push("/uploads") },
            dedupeKey: `uploads-failed:${summary.completedAt}`,
            message: `${newlyFailed.length} media ${newlyFailed.length === 1 ? "item needs" : "items need"} attention. Local files remain on this device.`,
            title: "Media upload failed",
            tone: "error",
          });
        }

        const outcome = syncFeedback(summary);
        if (outcome.tone === "warning") {
          notify({
            action: { label: "Open sync status", onPress: () => router.push("/sync") },
            dedupeKey: `sync-partial:${summary.completedAt}`,
            ...outcome,
          });
        } else {
          notify({
            dedupeKey: `sync-complete:${summary.completedAt}`,
            ...outcome,
          });
        }
      } catch (syncError) {
        const detail = message(syncError);
        setError(detail);
        notify({
          action: { label: "Open sync status", onPress: () => router.push("/sync") },
          dedupeKey: "sync-failed",
          message: detail,
          title: "Sync failed",
          tone: "error",
        });
      } finally {
        if (mounted.current) setSettings((value) => ({ ...value, syncInProgress: false }));
      }
    })();

    syncInFlight.current = task;
    void task.then(
      () => { if (syncInFlight.current === task) syncInFlight.current = null; },
      () => { if (syncInFlight.current === task) syncInFlight.current = null; },
    );
    return task;
  }, [loadLocal, loadRemote, notify, user]);

  useEffect(() => {
    mounted.current = true;
    void Network.getNetworkStateAsync().then((state) => {
      const next = isOnline(state);
      onlineRef.current = next;
      setOnline(next);
      if (!connectivityReady.current) {
        connectivityReady.current = true;
        if (!next) {
          notify({
            dedupeKey: "connectivity-offline",
            message: "Downloaded missions and saved field work remain available.",
            title: "Offline mode activated",
            tone: "warning",
          });
        }
      }
    });
    const networkSubscription = Network.addNetworkStateListener((state) => {
      const wasOnline = onlineRef.current;
      const next = isOnline(state);
      onlineRef.current = next;
      setOnline(next);
      if (!connectivityReady.current) {
        connectivityReady.current = true;
        if (!next) {
          notify({
            dedupeKey: "connectivity-offline",
            message: "Downloaded missions and saved field work remain available.",
            title: "Offline mode activated",
            tone: "warning",
          });
        }
        return;
      }
      if (wasOnline && !next) {
        notify({
          dedupeKey: "connectivity-offline",
          message: "Downloaded missions and saved field work remain available.",
          title: "Offline mode activated",
          tone: "warning",
        });
      } else if (!wasOnline && next) {
        notify({
          dedupeKey: "connectivity-restored",
          message: settings.autoSync ? "Queued field work will synchronize now." : "You can synchronize queued work when ready.",
          title: "Connection restored",
          tone: "success",
        });
      }
      if (shouldTriggerReconnectSync(wasOnline, next, settings.autoSync)) void syncNow();
    });
    const appStateSubscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        if (onlineRef.current && settings.autoSync) void syncNow();
        else void refresh();
      }
    });
    return () => {
      mounted.current = false;
      networkSubscription.remove();
      appStateSubscription.remove();
    };
  }, [notify, refresh, settings.autoSync, syncNow]);

  useEffect(() => {
    if (user) void refresh();
    else {
      setPackages([]);
      setRemotePackages([]);
      setUploads([]);
      setValidations([]);
      setOutbox([]);
      setLoading(false);
    }
  }, [refresh, user]);

  const downloadMission = useCallback(async (id: string) => {
    if (!user) return;
    if (!onlineRef.current) {
      const detail = "Connect to the internet to download a mission.";
      setError(detail);
      notify({
        dedupeKey: `mission-download-offline:${id}`,
        message: detail,
        title: "Mission download unavailable",
        tone: "warning",
      });
      return;
    }
    const isUpdate = packages.some((item) => item.mission.id === id);
    setLoading(true);
    setDownloadingMissionId(id);
    setError("");
    notify({
      dedupeKey: `mission-download-started:${id}`,
      message: isUpdate ? "Retrieving the latest approved mission revision." : "Preparing the approved mission for offline field work.",
      title: isUpdate ? "Mission update started" : "Mission download started",
      tone: "info",
    });
    try {
      await missionRepository.recordDownload(id);
      const remote = await missionRepository.getAssignedPackage(id);
      if (!remote) throw new Error("This mission is no longer assigned to you.");
      await offlineDatabase.downloadMissionPackage(user.id, remote);
      await loadLocal();
      setSelectedMissionId(id);
      notify({
        dedupeKey: `mission-download-complete:${id}:${remote.mission.missionRevision}`,
        message: `${remote.mission.code} is ready for offline field work.`,
        title: isUpdate ? "Mission update downloaded" : "Mission downloaded",
        tone: "success",
      });
    } catch (downloadError) {
      const detail = message(downloadError);
      setError(detail);
      notify({
        action: { label: "Open missions", onPress: () => router.push("/missions") },
        dedupeKey: `mission-download-failed:${id}`,
        message: detail,
        title: "Mission download failed",
        tone: "error",
      });
    } finally {
      setLoading(false);
      setDownloadingMissionId("");
    }
  }, [loadLocal, notify, packages, user]);

  const removeMission = useCallback(async (id: string) => {
    if (!user) return;
    setError("");
    try {
      await offlineDatabase.removeMissionDownload(user.id, id);
      await loadLocal();
    } catch (removeError) {
      setError(message(removeError));
    }
  }, [loadLocal, user]);

  const saveChecklist = useCallback(async (record: ChecklistRecord) => {
    if (!user) return;
    try {
    const next = { ...record, syncStatus: "pending" as const, updatedAt: new Date().toISOString() };
    await offlineDatabase.saveChecklist(
      user.id,
      next,
      createMutation("checklist", next.localId, next.serverId ? "update" : "create", next as unknown as Record<string, unknown>, next.serverId)
    );
    let flightStarted = false;
    if (next.type === "pre_flight" && next.overallStatus === "passed") {
      const currentFlight = packages.flatMap((item) => item.flights)
        .find((flight) => flight.id === next.flightSessionId);
      if (currentFlight && shouldAutoStartFromChecklist(currentFlight, next)) {
        const started: FlightSession = {
          ...currentFlight,
          status: "in_progress",
          startedAt: currentFlight.startedAt ?? new Date().toISOString(),
          syncStatus: "pending",
          localUpdatedAt: new Date().toISOString(),
        };
        await offlineDatabase.saveFlightUpdate(
          user.id,
          currentFlight,
          started,
          createMutation(
            "flight_session",
            currentFlight.id,
            "update",
            started as unknown as Record<string, unknown>,
            currentFlight.serverId
          )
        );
        flightStarted = true;
      }
    }
    await loadLocal();
    notify({
      dedupeKey: `checklist-saved:${next.localId}:${next.updatedAt}`,
      message: "Saved on this device and queued for synchronization.",
      title: "Checklist saved",
      tone: "success",
    });
    if (next.type === "pre_flight" && next.overallStatus === "passed") {
      notify({
        dedupeKey: `preflight-complete:${next.localId}:${next.updatedAt}`,
        message: flightStarted
          ? "All required checks passed. The approved flight has started."
          : "All required preflight checks passed.",
        title: "Preflight checklist completed",
        tone: "success",
      });
    }
    if (flightStarted) {
      notify({
        dedupeKey: `flight-started:${next.flightSessionId}:${next.updatedAt}`,
        message: "The start event is saved on this device and queued for synchronization.",
        title: "Flight started",
        tone: "success",
      });
    }
    } catch (failure) {
      notify({
        dedupeKey: `checklist-save-failed:${record.localId}`,
        message: message(failure),
        title: "Checklist save failed",
        tone: "error",
      });
      throw failure;
    }
  }, [loadLocal, notify, packages, user]);

  const updateFlight = useCallback(async (id: string, patch: Partial<FlightSession>) => {
    if (!user) return;
    const current = packages.flatMap((item) => item.flights).find((flight) => flight.id === id);
    if (!current) throw new Error("The flight is not downloaded.");
    const next = { ...current, ...patch, syncStatus: "pending" as const, localUpdatedAt: new Date().toISOString() };
    const queue = createMutation(
      "flight_session",
      id,
      "update",
      next as unknown as Record<string, unknown>,
      current.serverId
    );
    try {
      await offlineDatabase.saveFlightUpdate(user.id, current, patch, queue);
      await loadLocal();
      if (patch.status === "completed") {
        notify({
          dedupeKey: `flight-complete:${id}:${next.localUpdatedAt}`,
          message: "Completion is saved on this device and queued for synchronization.",
          title: "Flight completion saved",
          tone: "success",
        });
      }
    } catch (failure) {
      notify({
        dedupeKey: `flight-update-failed:${id}`,
        message: message(failure),
        title: patch.status === "completed" ? "Flight completion failed" : "Flight update failed",
        tone: "error",
      });
      throw failure;
    }
  }, [loadLocal, notify, packages, user]);

  const addUpload = useCallback(async (record: UploadRecord) => {
    if (!user) return;
    try {
      await offlineDatabase.saveUpload(
        user.id,
        record,
        createMutation("media", record.localId, "upload", record as unknown as Record<string, unknown>)
      );
      await loadLocal();
      notify({
        dedupeKey: `media-saved:${record.localId}`,
        message: "The original file is stored safely on this device.",
        title: "Media saved locally",
        tone: "success",
      });
      notify({
        action: { label: "Open uploads", onPress: () => router.push("/uploads") },
        dedupeKey: `media-queued:${record.localId}`,
        message: queuedMediaMessage(onlineRef.current),
        title: "Media queued for upload",
        tone: "info",
      });
    } catch (failure) {
      notify({
        dedupeKey: `media-save-failed:${record.localId}`,
        message: message(failure),
        title: "Media could not be saved",
        tone: "error",
      });
      throw failure;
    }
  }, [loadLocal, notify, user]);

  const removeUpload = useCallback(async (id: string) => {
    if (!user) return;
    const removed = await offlineDatabase.removeUpload(user.id, id);
    if (removed) deletePersistentFile(removed.persistentUri);
    await loadLocal();
  }, [loadLocal, user]);

  const addValidation = useCallback(async (record: ValidationRecord) => {
    if (!user) return;
    await offlineDatabase.saveValidation(
      user.id,
      record,
      createMutation(
        "validation_record",
        record.localId,
        record.serverId ? "update" : "create",
        record as unknown as Record<string, unknown>,
        record.serverId
      )
    );
    await loadLocal();
  }, [loadLocal, user]);

  const retryFailed = useCallback(async () => {
    if (!user) return;
    try {
      await offlineDatabase.retryFailed(user.id);
      await loadLocal();
      notify({
        dedupeKey: "retry-failed-queued",
        message: onlineRef.current ? "Failed items are ready for the next sync." : "Failed items will retry when the device is online.",
        title: "Retry queued",
        tone: "info",
      });
    } catch (failure) {
      notify({
        dedupeKey: "retry-failed-error",
        message: message(failure),
        title: "Could not queue retry",
        tone: "error",
      });
    }
  }, [loadLocal, notify, user]);

  const clearDrafts = useCallback(async () => {
    if (!user) return;
    for (const item of packages) await offlineDatabase.removeMissionDownload(user.id, item.mission.id);
    for (const upload of uploads) {
      const removed = await offlineDatabase.removeUpload(user.id, upload.localId);
      if (removed) deletePersistentFile(removed.persistentUri);
    }
    await loadLocal();
  }, [loadLocal, packages, uploads, user]);

  const missions = useMemo(() => packages.map((item) => item.mission), [packages]);
  const availableMissions = useMemo(() => {
    const downloaded = new Set(missions.map((item) => item.id));
    return remotePackages.map((item) => ({
      ...item.mission,
      offlineAvailable: downloaded.has(item.mission.id),
      updateAvailable: downloaded.has(item.mission.id)
        && item.mission.missionRevision > (missions.find((local) => local.id === item.mission.id)?.missionRevision ?? 0),
    }));
  }, [missions, remotePackages]);
  const flights = useMemo(() => packages.flatMap((item) => item.flights), [packages]);
  const checklistTemplates = useMemo(() => packages.flatMap((item) => item.checklistTemplates), [packages]);
  const checklists = useMemo(() => packages.flatMap((item) => item.checklists), [packages]);
  const validationSessions = useMemo(() => packages.flatMap((item) => item.validationSessions), [packages]);
  const species = useMemo(() => packages.flatMap((item) => item.species), [packages]);

  const value = useMemo<FieldAppState>(() => ({
    online,
    loading,
    error,
    missions,
    availableMissions,
    flights,
    checklistTemplates,
    checklists,
    uploads,
    validations,
    validationSessions,
    species,
    outbox,
    settings,
    selectedMissionId,
    downloadingMissionId,
    setSelectedMissionId,
    refresh,
    downloadMission,
    removeMission,
    saveChecklist,
    updateFlight,
    addUpload,
    removeUpload,
    addValidation,
    retryFailed,
    syncNow,
    clearDrafts,
  }), [
    online, loading, error, missions, availableMissions, flights, checklistTemplates,
    checklists, uploads, validations, validationSessions, species, outbox, settings,
    selectedMissionId, downloadingMissionId, refresh, downloadMission, removeMission, saveChecklist,
    updateFlight, addUpload, removeUpload, addValidation, retryFailed, syncNow, clearDrafts,
  ]);

  return <FieldAppContext.Provider value={value}>{children}</FieldAppContext.Provider>;
}

export function useFieldApp() {
  const context = useContext(FieldAppContext);
  if (!context) throw new Error("useFieldApp must be used within FieldAppProvider");
  return context;
}
