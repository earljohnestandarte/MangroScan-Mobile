import * as Network from "expo-network";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { currentUser } from "../data/mockData";
import * as authService from "../services/auth.service";
import * as checklistsService from "../services/checklists.service";
import * as flightSessionsService from "../services/flightSessions.service";
import * as missionsService from "../services/missions.service";
import { clearFieldDrafts, loadJson, saveJson } from "../services/storage.service";
import { syncOutbox } from "../services/sync.service";
import * as uploadsService from "../services/uploads.service";
import { friendlyErrorMessage } from "../src/api/errorMessages";
import type { AppSettings, ChecklistRecord, FieldUser, FlightSession, Mission, SyncQueueItem, UploadRecord, ValidationRecord } from "../types/domain";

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
  saveChecklist: (record: ChecklistRecord) => void;
  updateFlight: (id: string, patch: Partial<FlightSession>) => void;
  startFlight: (id: string) => Promise<void>;
  completeFlight: (id: string) => Promise<void>;
  failFlight: (id: string, status: "aborted" | "failed", reason: string) => Promise<void>;
  addUpload: (record: UploadRecord) => void;
  removeUpload: (id: string) => void;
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

  const downloadFieldWorkFor = useCallback(async (forUser: FieldUser) => {
    setMissionsLoading(true);
    setMissionsError(undefined);
    try {
      const result = await missionsService.downloadFieldWork(forUser);
      setMissions(result.missions);
      setFlights(result.flights);
      setSelectedMissionId((current) => current || result.missions[0]?.id || "");
    } catch (error) {
      setMissionsError(friendlyErrorMessage(error));
    } finally {
      setMissionsLoading(false);
    }
  }, []);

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
        downloadFieldWorkFor(result.user);
      } catch (error) {
        setAuthError(friendlyErrorMessage(error));
        throw error;
      }
    },
    [downloadFieldWorkFor]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setIsAuthenticated(false);
    }
  }, []);

  const enqueue = useCallback((item: SyncQueueItem) => {
    setOutbox((queue) => [item, ...queue]);
  }, []);

  const saveChecklist = useCallback(
    (record: ChecklistRecord) => {
      setChecklists((items) => [record, ...items.filter((item) => item.id !== record.id)]);
      if (!online) {
        enqueue(makeOutbox("checklist", "create", record));
        return;
      }
      checklistsService
        .submitChecklist(record)
        .then(() => {
          setChecklists((items) => items.map((item) => (item.id === record.id ? { ...item, syncStatus: "synced" } : item)));
        })
        .catch(() => {
          setChecklists((items) => items.map((item) => (item.id === record.id ? { ...item, syncStatus: "failed" } : item)));
          enqueue(makeOutbox("checklist", "create", record));
        });
    },
    [enqueue, online]
  );

  const updateFlight = useCallback(
    (id: string, patch: Partial<FlightSession>) => {
      setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, ...patch, syncStatus: "pending_sync" } : flight)));
      enqueue(makeOutbox("flight_session", "update", { id, patch }));
    },
    [enqueue]
  );

  const startFlight = useCallback(
    async (id: string) => {
      const startedAtIso = now();
      setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, status: "flying", startedAt: new Date().toLocaleString() } : flight)));
      if (!online) {
        enqueue(makeOutbox("flight_session", "update", { id, action: "start", startedAt: startedAtIso }));
        return;
      }
      try {
        await flightSessionsService.startFlight(id, startedAtIso);
        setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, syncStatus: "synced" } : flight)));
      } catch (error) {
        setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, syncStatus: "failed" } : flight)));
        enqueue(makeOutbox("flight_session", "update", { id, action: "start", startedAt: startedAtIso }));
        throw error;
      }
    },
    [enqueue, online]
  );

  const completeFlight = useCallback(
    async (id: string) => {
      const endedAtIso = now();
      setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, status: "completed", endedAt: new Date().toLocaleString() } : flight)));
      if (!online) {
        enqueue(makeOutbox("flight_session", "update", { id, action: "complete", endedAt: endedAtIso }));
        return;
      }
      try {
        await flightSessionsService.completeFlight(id, endedAtIso);
        setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, syncStatus: "synced" } : flight)));
      } catch (error) {
        setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, syncStatus: "failed" } : flight)));
        enqueue(makeOutbox("flight_session", "update", { id, action: "complete", endedAt: endedAtIso }));
        throw error;
      }
    },
    [enqueue, online]
  );

  const failFlight = useCallback(
    async (id: string, status: "aborted" | "failed", reason: string) => {
      const endedAtIso = now();
      setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, status, endedAt: new Date().toLocaleString() } : flight)));
      if (!online) {
        enqueue(makeOutbox("flight_session", "update", { id, action: "fail", status, reason, endedAt: endedAtIso }));
        return;
      }
      try {
        await flightSessionsService.failFlight(id, status, reason, endedAtIso);
        setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, syncStatus: "synced" } : flight)));
      } catch (error) {
        setFlights((items) => items.map((flight) => (flight.id === id ? { ...flight, syncStatus: "failed" } : flight)));
        enqueue(makeOutbox("flight_session", "update", { id, action: "fail", status, reason, endedAt: endedAtIso }));
        throw error;
      }
    },
    [enqueue, online]
  );

  const addUpload = useCallback(
    (record: UploadRecord) => {
      setUploads((items) => [record, ...items]);

      if (!uploadsService.isUploadTypeSupported(record.dataType)) {
        setUploads((items) => items.map((item) => (item.id === record.id ? { ...item, syncStatus: "local_only" } : item)));
        return;
      }
      if (!online) {
        enqueue(makeOutbox("upload", "upload", record));
        return;
      }
      uploadsService
        .uploadRecord(record)
        .then((mediaAssetId) => {
          setUploads((items) => items.map((item) => (item.id === record.id ? { ...item, mediaAssetId, syncStatus: "synced", progress: 100, errorMessage: undefined } : item)));
        })
        .catch((error) => {
          setUploads((items) => items.map((item) => (item.id === record.id ? { ...item, syncStatus: "failed", errorMessage: friendlyErrorMessage(error) } : item)));
          enqueue(makeOutbox("upload", "upload", record));
        });
    },
    [enqueue, online]
  );

  const removeUpload = useCallback((id: string) => {
    setUploads((items) => items.filter((item) => item.id !== id));
  }, []);

  const addValidation = useCallback((record: ValidationRecord) => {
    // Ground-truth validation has no permitted endpoint for the Drone Operator role — stays local-only, never queued for sync.
    setValidations((items) => [{ ...record, syncStatus: "local_only" }, ...items]);
  }, []);

  const retryFailed = useCallback(() => {
    setOutbox((items) =>
      items.map((item) => (item.syncStatus === "failed" ? { ...item, syncStatus: "pending_sync", errorMessage: undefined } : item))
    );
    setUploads((items) =>
      items.map((item) => (item.syncStatus === "failed" ? { ...item, syncStatus: "pending_sync", errorMessage: undefined } : item))
    );
  }, []);

  const syncNow = useCallback(async () => {
    setOutbox((items) => items.map((item) => (item.syncStatus === "synced" || item.syncStatus === "local_only" ? item : { ...item, syncStatus: "syncing" })));
    const synced = await syncOutbox(outbox, online);
    setOutbox(synced);

    const syncedIdsByType: Record<string, Set<string>> = { checklist: new Set(), flight_session: new Set(), upload: new Set() };
    for (const item of synced) {
      if (item.syncStatus !== "synced") continue;
      const id = (item.entityPayload as { id?: string })?.id;
      if (id && syncedIdsByType[item.entityType]) syncedIdsByType[item.entityType].add(id);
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
  }, [online, outbox]);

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
  }, [isAuthenticated, user, downloadFieldWorkFor]);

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
      saveChecklist,
      updateFlight,
      startFlight,
      completeFlight,
      failFlight,
      addUpload,
      removeUpload,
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
      saveChecklist,
      updateFlight,
      startFlight,
      completeFlight,
      failFlight,
      addUpload,
      removeUpload,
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
