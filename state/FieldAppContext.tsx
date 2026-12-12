import * as Network from "expo-network";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { currentUser } from "../data/mockData";
import * as authService from "../services/auth.service";
import * as checklistsService from "../services/checklists.service";
import * as flightSessionsService from "../services/flightSessions.service";
import * as missionsService from "../services/missions.service";
import { clearFieldDrafts, loadJson, saveJson } from "../services/storage.service";
import { syncOutbox } from "../services/sync.service";
import * as uploadsService from "../services/uploads.service";
import { friendlyErrorMessage } from "../src/api/errorMessages";
import { NetworkError } from "../src/api/ApiError";
import { latestChecklist } from "../src/utils/flightLifecycle";
import type { AppSettings, ChecklistRecord, ChecklistType, FieldUser, FlightSession, Mission, SyncQueueItem, UploadRecord, ValidationRecord } from "../types/domain";
import { useToast } from "./ToastContext";

interface FieldAppState {
  user: FieldUser;
  isAuthenticated: boolean;
  authLoading: boolean;
  authError?: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  online: boolean;
  missions: Mission[];
  missionsLoading: boolean;
  missionsError?: string;
  flights: FlightSession[];
  checklists: ChecklistRecord[];
  uploads: UploadRecord[];
  validations: ValidationRecord[];
  outbox: SyncQueueItem[];
  settings: AppSettings;
  selectedMissionId: string;
  setSelectedMissionId: (id: string) => void;
  selectedFlightId: string;
  setSelectedFlightId: (id: string) => void;
  selectedChecklistType: ChecklistType;
  setSelectedChecklistType: (type: ChecklistType) => void;
  saveChecklist: (record: ChecklistRecord) => Promise<void>;
  updateFlight: (id: string, patch: Partial<FlightSession>) => void;
  startFlight: (id: string) => Promise<void>;
  completeFlight: (id: string) => Promise<void>;
  failFlight: (id: string, status: "aborted" | "failed", reason: string) => Promise<void>;
  addUpload: (record: UploadRecord) => void;
  removeUpload: (id: string) => void;
  retryUpload: (record: UploadRecord) => void;
  addValidation: (record: ValidationRecord) => void;
  retryFailed: () => void;
  syncNow: () => Promise<void>;
  clearDrafts: () => Promise<void>;
}

const FieldAppContext = createContext<FieldAppState | undefined>(undefined);

const keys = {
  user: "user",
  missions: "missions",
  flights: "flights",
  checklists: "checklists",
  uploads: "uploads",
  validations: "validations",
  outbox: "outbox",
  settings: "settings"
};

const emptyMissions: Mission[] = [];
const emptyFlights: FlightSession[] = [];
const emptyChecklists: ChecklistRecord[] = [];
const emptyUploads: UploadRecord[] = [];
const emptyValidations: ValidationRecord[] = [];
const emptyOutbox: SyncQueueItem[] = [];
const defaultSettings: AppSettings = {
  appMode: "api",
  autoSync: true,
  storageUsageLabel: "0 MB local field cache"
};

const now = () => new Date().toISOString();

function makeOutbox(entityType: SyncQueueItem["entityType"], operationType: SyncQueueItem["operationType"], entityPayload: unknown): SyncQueueItem {
  const timestamp = now();
  return {
    localId: `outbox-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    entityType,
    operationType,
    entityPayload,
    syncStatus: "pending_sync",
    retryCount: 0,
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

export function FieldAppProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [user, setUser] = useState<FieldUser>(currentUser);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | undefined>(undefined);

  const [online, setOnline] = useState(true);
  const [missions, setMissions] = useState<Mission[]>(emptyMissions);
  const [missionsLoading, setMissionsLoading] = useState(false);
  const [missionsError, setMissionsError] = useState<string | undefined>(undefined);
  const [flights, setFlights] = useState<FlightSession[]>(emptyFlights);
  const [checklists, setChecklists] = useState<ChecklistRecord[]>(emptyChecklists);
  const [uploads, setUploads] = useState<UploadRecord[]>(emptyUploads);
  const [validations, setValidations] = useState<ValidationRecord[]>(emptyValidations);
  const [outbox, setOutbox] = useState<SyncQueueItem[]>(emptyOutbox);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [selectedMissionId, setSelectedMissionId] = useState("");
  const [selectedFlightId, setSelectedFlightId] = useState("");
  const [selectedChecklistType, setSelectedChecklistType] = useState<ChecklistType>("pre-flight");
  const activeFlightActions = useRef(new Set<string>());
  const syncRunning = useRef(false);

  const downloadFieldWorkFor = useCallback(async (forUser: FieldUser) => {
    setMissionsLoading(true);
    setMissionsError(undefined);
    try {
      const result = await missionsService.downloadFieldWork(forUser);
      setMissions(result.missions);
      setFlights(result.flights);
      setSelectedMissionId((current) => current || result.missions[0]?.id || "");
      setSelectedFlightId((current) => current || result.flights.find((flight) => flight.missionId === result.missions[0]?.id)?.id || "");
    } catch (error) {
      setMissionsError(friendlyErrorMessage(error));
    } finally {
      setMissionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !online || !selectedFlightId) return;
    let current = true;
    void checklistsService.listFlightChecklists(selectedFlightId).then((rows) => {
      if (!current) return;
      const savedIds = new Set(rows.map((row) => row.id));
      setChecklists((previous) => [
        ...previous.filter((record) => !savedIds.has(record.id)
          && (record.flightSessionId !== selectedFlightId || record.syncStatus !== "synced" || !record.id.startsWith("chk-local-"))),
        ...rows,
      ]);
    }).catch(() => undefined);
    return () => { current = false; };
  }, [isAuthenticated, online, selectedFlightId]);

  useEffect(() => {
    let mounted = true;
    async function restore() {
      const valid = await authService.hasValidSession();
      if (!mounted) return;
      if (!valid) {
        setAuthLoading(false);
        return;
      }
      setIsAuthenticated(true);
      let resolvedUser = currentUser;
      try {
        resolvedUser = await authService.fetchCurrentUser();
        if (!mounted) return;
        setUser(resolvedUser);
        saveJson(keys.user, resolvedUser);
      } catch {
        resolvedUser = await loadJson(keys.user, currentUser);
        if (!mounted) return;
        setUser(resolvedUser);
      } finally {
        if (mounted) setAuthLoading(false);
      }
      if (mounted) downloadFieldWorkFor(resolvedUser);
    }
    restore();
    return () => {
      mounted = false;
    };
  }, [downloadFieldWorkFor]);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const [storedMissions, storedFlights, storedChecklists, storedUploads, storedValidations, storedOutbox, storedSettings] =
        await Promise.all([
          loadJson(keys.missions, emptyMissions),
          loadJson(keys.flights, emptyFlights),
          loadJson(keys.checklists, emptyChecklists),
          loadJson(keys.uploads, emptyUploads),
          loadJson(keys.validations, emptyValidations),
          loadJson(keys.outbox, emptyOutbox),
          loadJson(keys.settings, defaultSettings)
        ]);
      if (!mounted) return;
      setMissions(storedMissions);
      setFlights(storedFlights);
      setChecklists(storedChecklists);
      setUploads(storedUploads);
      setValidations(storedValidations);
      setOutbox(storedOutbox);
      setSettings(storedSettings);
      setSelectedMissionId((current) => current || storedMissions[0]?.id || "");
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      const state = await Network.getNetworkStateAsync();
      setOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
    }, 5000);
    Network.getNetworkStateAsync().then((state) => setOnline(Boolean(state.isConnected && state.isInternetReachable !== false)));
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    saveJson(keys.missions, missions);
  }, [missions]);
  useEffect(() => {
    saveJson(keys.flights, flights);
  }, [flights]);
  useEffect(() => {
    saveJson(keys.checklists, checklists);
  }, [checklists]);
  useEffect(() => {
    saveJson(keys.uploads, uploads);
  }, [uploads]);
  useEffect(() => {
    saveJson(keys.validations, validations);
  }, [validations]);
  useEffect(() => {
    saveJson(keys.outbox, outbox);
  }, [outbox]);
  useEffect(() => {
    saveJson(keys.settings, settings);
  }, [settings]);

  const login = useCallback(
    async (email: string, password: string) => {
      setAuthError(undefined);
      try {
        const result = await authService.login(email, password);
        setUser(result.user);
        saveJson(keys.user, result.user);
        setIsAuthenticated(true);
        toast.showSuccess(`Welcome back, ${result.user.fullName}`);
        downloadFieldWorkFor(result.user);
      } catch (error) {
        const msg = friendlyErrorMessage(error);
        setAuthError(msg);
        toast.showError(`Login failed: ${msg}`);
        throw error;
      }
    },
    [downloadFieldWorkFor, toast]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
      toast.showInfo("Logged out successfully");
    } finally {
      setIsAuthenticated(false);
    }
  }, [toast]);

  const enqueue = useCallback((item: SyncQueueItem) => {
    setOutbox((queue) => [item, ...queue]);
  }, []);

  const saveChecklist = useCallback(
    async (record: ChecklistRecord) => {
      if (online && flights.find((flight) => flight.id === record.flightSessionId)?.syncStatus !== "pending_sync") {
        try {
          const saved = await checklistsService.submitChecklist(record);
          setChecklists((items) => [{ ...record, id: saved.checklist_id, checkedAt: saved.created_at, syncStatus: "synced" }, ...items]);
          toast.showSuccess("Checklist saved to MangroScan");
          return;
        } catch (error) {
          if (!(error instanceof NetworkError)) throw error;
        }
      }
      setChecklists((items) => [record, ...items]);
      enqueue(makeOutbox("checklist", "create", record));
      toast.showInfo("Checklist queued on this device. Sync when connected.");
    },
    [enqueue, flights, online, toast]
  );

  const updateFlight = useCallback(
    (id: string, patch: Partial<FlightSession>) => {
      setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, ...patch, syncStatus: "pending_sync" } : flight)));
      enqueue(makeOutbox("flight_session", "update", { id, patch }));
      toast.showInfo("Flight details updated");
    },
    [enqueue, toast]
  );

  const recordFlightAction = useCallback(async (
    flight: FlightSession, patch: Partial<FlightSession>, payload: unknown, request: () => Promise<void>,
  ) => {
    if (activeFlightActions.current.has(flight.id)) return;
    activeFlightActions.current.add(flight.id);
    try {
      let status: FlightSession["syncStatus"] = "pending_sync";
      if (online && flight.syncStatus !== "pending_sync") {
        try {
          await request();
          status = "synced";
        } catch (error) {
          if (!(error instanceof NetworkError)) throw error;
        }
      }
      if (status === "pending_sync") enqueue(makeOutbox("flight_session", "update", payload));
      setFlights((items) => items.map((item) => item.id === flight.id ? { ...item, ...patch, syncStatus: status } : item));
      toast.showInfo(status === "synced" ? `Flight ${flight.code} updated` : `Flight ${flight.code} is queued to sync`);
    } finally {
      activeFlightActions.current.delete(flight.id);
    }
  }, [enqueue, online, toast]);

  const startFlight = useCallback(async (id: string) => {
    const flight = flights.find((item) => item.id === id);
    const preflight = latestChecklist(checklists, id, "pre-flight");
    if (flight?.status !== "planned" || preflight?.overallStatus !== "passed" || ["failed", "conflict"].includes(preflight.syncStatus)) {
      throw new Error("Submit a passed pre-flight checklist before recording takeoff.");
    }
    if (online && preflight.syncStatus !== "synced") throw new Error("Sync the passed checklist before recording takeoff.");
    const startedAt = now();
    await recordFlightAction(flight, { status: "flying", startedAt }, { id, action: "start", startedAt },
      () => flightSessionsService.startFlight(id, startedAt));
  }, [checklists, flights, online, recordFlightAction]);

  const completeFlight = useCallback(async (id: string) => {
    const flight = flights.find((item) => item.id === id);
    if (flight?.status !== "flying") throw new Error("Only a flight in progress can be completed.");
    const endedAt = now();
    await recordFlightAction(flight, { status: "completed", endedAt }, { id, action: "complete", endedAt },
      () => flightSessionsService.completeFlight(id, endedAt));
  }, [flights, recordFlightAction]);

  const failFlight = useCallback(async (id: string, status: "aborted" | "failed", reason: string) => {
    const flight = flights.find((item) => item.id === id);
    if (flight?.status !== "flying" || !reason.trim()) throw new Error("Enter a reason for the flight record.");
    const endedAt = now();
    await recordFlightAction(flight, { status, endedAt }, { id, action: "fail", status, reason, endedAt },
      () => flightSessionsService.failFlight(id, status, reason, endedAt));
  }, [flights, recordFlightAction]);

  const addUpload = useCallback(
    (record: UploadRecord) => {
      setUploads((items) => [record, ...items]);
      toast.showSuccess(`Added "${record.fileName}" to upload queue`);

      if (!uploadsService.isUploadTypeSupported(record.dataType)) {
        setUploads((items) => items.map((item) => (item.id === record.id ? { ...item, syncStatus: "local_only" } : item)));
        return;
      }
      if (!online) {
        enqueue(makeOutbox("upload", "upload", record));
        return;
      }

      setUploads((items) =>
        items.map((item) => (item.id === record.id ? { ...item, syncStatus: "syncing", progress: 0 } : item))
      );

      uploadsService
        .uploadRecord(record, (progress) => {
          setUploads((items) =>
            items.map((item) => (item.id === record.id ? { ...item, progress, syncStatus: "syncing" } : item))
          );
        })
        .then((mediaAssetId) => {
          setUploads((items) =>
            items.map((item) =>
              item.id === record.id
                ? { ...item, mediaAssetId, syncStatus: "synced", progress: 100, errorMessage: undefined }
                : item
            )
          );
          toast.showSuccess(`Uploaded "${record.fileName}" successfully`);
        })
        .catch((error) => {
          setUploads((items) =>
            items.map((item) =>
              item.id === record.id
                ? { ...item, syncStatus: "failed", errorMessage: friendlyErrorMessage(error) }
                : item
            )
          );
          enqueue(makeOutbox("upload", "upload", record));
          toast.showError(`Upload failed for "${record.fileName}": ${friendlyErrorMessage(error)}`);
        });
    },
    [enqueue, online, toast]
  );

  const retryUpload = useCallback(
    (record: UploadRecord) => {
      if (!online) {
        toast.showWarning("Offline: connect to network to retry upload.");
        return;
      }
      setUploads((items) =>
        items.map((item) =>
          item.id === record.id
            ? { ...item, syncStatus: "syncing", progress: 0, errorMessage: undefined }
            : item
        )
      );

      uploadsService
        .uploadRecord(record, (progress) => {
          setUploads((items) =>
            items.map((item) => (item.id === record.id ? { ...item, progress, syncStatus: "syncing" } : item))
          );
        })
        .then((mediaAssetId) => {
          setUploads((items) =>
            items.map((item) =>
              item.id === record.id
                ? { ...item, mediaAssetId, syncStatus: "synced", progress: 100, errorMessage: undefined }
                : item
            )
          );
          toast.showSuccess(`Uploaded "${record.fileName}" successfully`);
        })
        .catch((error) => {
          setUploads((items) =>
            items.map((item) =>
              item.id === record.id
                ? { ...item, syncStatus: "failed", errorMessage: friendlyErrorMessage(error) }
                : item
            )
          );
          toast.showError(`Upload failed for "${record.fileName}": ${friendlyErrorMessage(error)}`);
        });
    },
    [online, toast]
  );

  const removeUpload = useCallback((id: string) => {
    setUploads((items) => items.filter((item) => item.id !== id));
    toast.showInfo("Upload removed from queue");
  }, [toast]);

  const addValidation = useCallback((record: ValidationRecord) => {
    // Ground-truth validation has no permitted endpoint for the Drone Operator role — stays local-only, never queued for sync.
    setValidations((items) => [{ ...record, syncStatus: "local_only" }, ...items]);
    toast.showSuccess(`Validation draft saved for Plot ${record.monitoringPlot}`);
  }, [toast]);

  const retryFailed = useCallback(() => {
    setOutbox((items) =>
      items.map((item) => (item.syncStatus === "failed" ? { ...item, syncStatus: "pending_sync", errorMessage: undefined } : item))
    );
    setUploads((items) =>
      items.map((item) => (item.syncStatus === "failed" ? { ...item, syncStatus: "pending_sync", errorMessage: undefined } : item))
    );
    toast.showInfo("Failed queue items re-queued for sync");
  }, [toast]);

  const syncNow = useCallback(async () => {
    if (syncRunning.current) return;
    if (!online) {
      toast.showWarning("Connect to the network, then try syncing again.");
      return;
    }
    syncRunning.current = true;
    setOutbox((items) => items.map((item) => (item.syncStatus === "synced" || item.syncStatus === "local_only" ? item : { ...item, syncStatus: "syncing" })));
    try {
      const synced = await syncOutbox(outbox, online);
      const results = new Map(synced.map((item) => [item.localId, item]));
      setOutbox((items) => items.map((item) => results.get(item.localId) ?? item));

      const syncedIdsByType: Record<string, Set<string>> = { checklist: new Set(), flight_session: new Set(), upload: new Set() };
      for (const item of synced) {
        if (item.syncStatus !== "synced") continue;
        const id = (item.entityPayload as { id?: string })?.id;
        if (id && syncedIdsByType[item.entityType]) syncedIdsByType[item.entityType].add(id);
      }
      for (const item of synced) {
        if (item.entityType === "flight_session" && item.syncStatus !== "synced") {
          const id = (item.entityPayload as { id?: string })?.id;
          if (id) syncedIdsByType.flight_session.delete(id);
        }
      }
      if (syncedIdsByType.checklist.size) {
        setChecklists((items) => items.map((item) => (syncedIdsByType.checklist.has(item.id) ? { ...item, syncStatus: "synced" } : item)));
      }
      if (syncedIdsByType.flight_session.size) {
        setFlights((items) => items.map((item) => (syncedIdsByType.flight_session.has(item.id) ? { ...item, syncStatus: "synced" } : item)));
      }
      if (syncedIdsByType.upload.size) {
        setUploads((items) => items.map((item) => (syncedIdsByType.upload.has(item.id) ? { ...item, syncStatus: "synced", progress: 100 } : item)));
      }
      setSettings((value) => ({ ...value, lastSyncAt: new Date().toLocaleString() }));
      if (synced.some((item) => item.syncStatus === "failed" || item.syncStatus === "conflict")) {
        toast.showWarning("Some records need attention. Review the sync queue.");
      } else {
        toast.showSuccess("Queued records synced");
      }
    } catch (error) {
      toast.showError(`Sync failed: ${friendlyErrorMessage(error)}`);
    } finally {
      syncRunning.current = false;
    }
  }, [online, outbox, toast]);

  const clearDrafts = useCallback(async () => {
    await clearFieldDrafts();
    setChecklists(emptyChecklists);
    setUploads(emptyUploads);
    setValidations(emptyValidations);
    setOutbox(emptyOutbox);
    setSettings(defaultSettings);
    if (isAuthenticated) {
      downloadFieldWorkFor(user);
    } else {
      setMissions(emptyMissions);
      setFlights(emptyFlights);
    }
    toast.showInfo("Local drafts cache reset");
  }, [isAuthenticated, user, downloadFieldWorkFor, toast]);

  const value = useMemo<FieldAppState>(
    () => ({
      user,
      isAuthenticated,
      authLoading,
      authError,
      login,
      logout,
      online,
      missions,
      missionsLoading,
      missionsError,
      flights,
      checklists,
      uploads,
      validations,
      outbox,
      settings,
      selectedMissionId,
      setSelectedMissionId,
      selectedFlightId,
      setSelectedFlightId,
      selectedChecklistType,
      setSelectedChecklistType,
      saveChecklist,
      updateFlight,
      startFlight,
      completeFlight,
      failFlight,
      addUpload,
      removeUpload,
      retryUpload,
      addValidation,
      retryFailed,
      syncNow,
      clearDrafts
    }),
    [
      user,
      isAuthenticated,
      authLoading,
      authError,
      login,
      logout,
      online,
      missions,
      missionsLoading,
      missionsError,
      flights,
      checklists,
      uploads,
      validations,
      outbox,
      settings,
      selectedMissionId,
      selectedFlightId,
      selectedChecklistType,
      saveChecklist,
      updateFlight,
      startFlight,
      completeFlight,
      failFlight,
      addUpload,
      removeUpload,
      retryUpload,
      addValidation,
      retryFailed,
      syncNow,
      clearDrafts
    ]
  );

  return <FieldAppContext.Provider value={value}>{children}</FieldAppContext.Provider>;
}

export function useFieldApp() {
  const context = useContext(FieldAppContext);
  if (!context) {
    throw new Error("useFieldApp must be used within FieldAppProvider");
  }
  return context;
}
