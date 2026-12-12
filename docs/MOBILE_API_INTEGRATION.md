# Mobile API Integration

MangroScan Mobile talks to the Laravel REST API described in `docs/FRONTEND_API_MANUAL.md`. It never held a Supabase integration to migrate away from — this document describes the from-scratch integration that replaced the app's original mock-data prototype.

## Base URL configuration

Set `EXPO_PUBLIC_API_BASE_URL` in a local `.env` file (see `.env.example`), e.g.:

```
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.20:8000/api/v1
```

`localhost` only works from a web build or a simulator on the same machine as the API — a physical device needs the machine's LAN IP or a tunnel (`expo start --tunnel`). `.env` is gitignored; only `.env.example` is committed.

## Authentication

- `src/auth/tokenStore.ts` stores the bearer token and `expires_at` in `expo-secure-store` (not AsyncStorage — this is the one piece of app state that's actually a credential).
- `services/auth.service.ts` wraps `AUTH-01`/`AUTH-02`/`AUTH-03` (login / me / logout).
- `AUTH-04` (refresh) is **not used**. Its tracker row says `Done`, but its own endpoint section in `FRONTEND_API_MANUAL.md` and the Discrepancies section both say it isn't implemented, and the Kanban doc has no implementation detail for it at all. Tokens expire after 60 minutes; the app re-authenticates via the Login screen rather than depending on an undocumented refresh flow.
- `app/login.tsx` is a route outside the `(tabs)` group. `app/(tabs)/_layout.tsx` redirects to it whenever `isAuthenticated` is false; `login.tsx` redirects to `/` once authenticated. Both show a spinner while `authLoading` (session restore) is in flight.
- On successful login or a valid restored session, `FieldAppContext` automatically downloads the user's assigned field work (see below).

## Mission and flight download

`services/missions.service.ts#downloadFieldWork`:

1. `SYNC-01` registers the device (id generated once, cached in AsyncStorage — not a credential).
2. `SYNC-02` (`/mobile/bootstrap`) returns the assigned missions and flights in one call. This is the primary "give me my approved field work" endpoint for a Drone Operator.
3. `SITE-01` and `DRONE-01` are each called once to resolve site and drone display names (`SurveyMissionResource`/`FlightSessionResource` only carry `site_id`/`drone_id`).
4. `MSN-03` is called per mission to resolve the team (for the "assigned pilot / validator" display — see caveats below).

`SYNC-03` (per-mission bundle) and `MSN-01` (plain mission list) are documented but unused here: bootstrap already returns everything a Drone Operator can see, and its RBAC scoping guarantees every mission/flight returned to this role has the user as an assigned pilot or team member.

**Caveats, documented rather than silently worked around:**

- `assignedDrone` is a comma-joined list of drone names actually used across the mission's flights (the real schema has no single "mission drone" — that's a mobile-mock-only concept the domain type still carries).
- `assignedSensors` is always empty. Resolving it would need a `DRONE-03` call per unique drone; skipped to avoid N+1 requests on every mission list load.
- `assignedPilot` is the current user's name if any of the mission's flights (or team entries) has them as pilot — RBAC guarantees this for every mission the operator can see. `assignedValidator` shows "Assigned"/"Unassigned" only, since there's no endpoint available to this role that resolves an arbitrary `user_id` to a display name.
- `MissionStatus` was trimmed to the server's real enum (`planned, in_progress, completed, cancelled, failed`). The prototype's `postponed`/`rescheduled` never come from the API.

## Checklists

`CHK-01` (`POST /flights/{id}/checklists`) expects exactly 6 fixed booleans (`battery_ok, weather_ok, gps_ok, camera_ok, lidar_depth_ok, storage_ok`) plus `overall_status`/`remarks` — not the free-form 10-item list the Checklists screen collects. `src/api/mappers/checklist.ts#buildChecklistPayload` maps the 6 matching items (only an explicit "pass" counts as OK — "fail" and "n/a" both map to `false`, since neither means the check was confirmed good) and drops the other 4 (`body_ok`, `takeoff_safe`, `route_verified`, `rth_checked`), which remain local-only gating checks the UI still shows but never sends.

## Flight lifecycle

`FLT-05`/`FLT-06`/`FLT-07` back `startFlight`/`completeFlight`/`failFlight` in `FieldAppContext`. `FLT-07` requires a `reason` string the one-tap Abort/Fail buttons don't collect from the user; a generic, truthful reason ("Aborted by pilot from the mobile app.") is sent rather than adding a new prompt UI or blocking the action.

## Media and sensor dataset upload

Two-phase, per `docs/FRONTEND_API_MANUAL.md`:

1. `MEDIA-02` / `SDS-01` — POST JSON metadata (with an `Idempotency-Key` header) → `{upload_id, storage_key, upload_url}`.
2. PUT the file bytes directly to `upload_url` (`src/api/upload.ts`, via `expo-file-system`'s `File` + `expo/fetch` — never through Laravel).
3. `MEDIA-03` / `SDS-02` — finalize (same `Idempotency-Key`, reused on retry so a retried upload doesn't create a duplicate server-side record).

Mapping from the local `UploadDataType`:

| Local type | Endpoint |
|---|---|
| `rgb_image`, `field_photo`, `video` | `MEDIA-02`/`MEDIA-03` |
| `lidar_point_cloud`, `depth_map`, `gps_log`, `imu_log` | `SDS-01`/`SDS-02` (requires a `sensor_id`) |
| `photogrammetry_product`, `supporting_document` | **No matching endpoint.** Stays `local_only`, excluded from any sync attempt, labeled in the Uploads screen. |

`SDS-01` requires `sensor_id`, which the original prototype's data model had no field or UI for at all. The Uploads screen now shows a Sensor picker (sourced from `DRONE-03` for the selected flight's drone) when a sensor-dataset type is chosen; `UploadRecord.sensorId` and `FlightSession.droneId` were added to `types/domain.ts` to support it.

`checksum_sha256` (optional on both endpoints) is intentionally never computed — the only way to get it client-side would be to load the entire file into memory via `expo-file-system`'s `File.bytes()`, which is unsafe for multi-gigabyte video/LiDAR captures.

The "Simulate Import" button (a demo action that fabricated an `UploadRecord` pointing at a file that never existed on disk) was removed — it can never succeed against a real upload endpoint.

## AI processing

After an image or video upload is finalized online, the Uploads screen exposes **Analyze**. It creates a Laravel `JOB-02` request with an idempotency key, maps image/video detection to the corresponding job type, and polls `JOB-03` until the server reports `completed` or `failed`. The mobile client never calls FastAPI and never receives an AI credential. Detection is the default mobile capability; classification and full-pipeline processing remain available from the web research workflow.

## Offline queue and retry

Flight transitions use the Laravel endpoints when connected. The confirmed status changes after the server accepts the action. A rejected online action leaves the current flight status available for correction. Offline actions enter the local outbox in timestamp order. If an earlier action fails to sync, later entries for that flight wait until it is resolved. Entries for other flights can continue.
`services/sync.service.ts#syncOutbox` (invoked by "Sync Now"/auto-retry) replays each pending outbox item through its specific endpoint — `checklists.service`, `flightSessions.service`, or `uploads.service` — rather than the generic `SYNC-04` mobile sync-push endpoint.

**Why not `SYNC-04`/`SYNC-05`:** both were unblocked in the tracker on the same day this integration was written, verified only against SQLite (not the production-shaped PostgreSQL/PostGIS database), and would require building a cursor/conflict-resolution UI against an endpoint with no track record. The per-entity endpoints this integration uses instead are all independently stable and already match the app's existing per-item outbox model. Revisit `SYNC-04`/`SYNC-05` once they've been confirmed against Postgres in a real environment.

A `409` response maps the outbox item to `conflict`; any other failure maps to `failed` with a normalized message (see Error handling). `retryFailed()` resets `failed` items back to `pending_sync` for the next `syncNow()`.

Ground-truth validation drafts (`validation.tsx`) are marked `local_only` at creation and never enter the outbox — see "Endpoints intentionally not used" below.

## Error handling

`src/api/errorMessages.ts#friendlyErrorMessage` normalizes `ApiError`/`NetworkError` into user-facing copy:

| Status | Meaning shown to the user |
|---|---|
| 401 | "Your session has expired. Please sign in again." |
| 403 | "You don't have permission to do that." |
| 404 | "That record is no longer available." |
| 409 | The server's conflict message (surfaced verbatim — usually a lifecycle/idempotency conflict) |
| 422 | The first field validation message from `error.details` |
| 429 | "Too many requests. Please wait a moment and try again." |
| 5xx | "The server is temporarily unavailable. Try again shortly." |
| network failure | "Check your connection and try again." |

No raw stack traces or Laravel error payloads are ever shown to the user.

## Endpoints intentionally not used

| Endpoint | Reason |
|---|---|
| `AUTH-04` (refresh) | No real implementation despite `Done` tracker status (see Authentication above) |
| `SYNC-04`/`SYNC-05` | Unverified against the production database as of this integration; see Offline queue above |
| `SITE-05` | Tracker's only genuinely `Not Done` row in mobile's scope; not used anyway (mobile never deletes sites) |
| `BAT-*`, `SENSOR-02`, `CAL-01`, `ENV-01`, `DRONE-04` | Under construction/unverified, and no current screen needs them |
| `MEDIA-05` (download URL) | Blocked; mobile only uploads, never downloads media |
| `VAL-*`/`GT-*` (ground-truth validation) | The Drone Operator role has no permission for these, and the task scope explicitly excludes ground-truth validation from mobile. The Validation screen stays a local-only draft tool. |

## Files

- `src/api/client.ts` — central request function (auth header, `Idempotency-Key`/`X-Request-ID`, envelope parsing, `ApiError`/`NetworkError`)
- `src/api/endpoints/*.ts` — one file per API resource
- `src/api/mappers/*.ts` — wire (snake_case) → local domain type conversion
- `src/api/upload.ts` — raw file PUT to a signed URL
- `src/auth/tokenStore.ts` — secure token storage
- `services/*.ts` — the app's existing service layer, now backed by the API instead of mock data

## Institutional sign-in refinement

The app uses Expo SDK 57 and React Native 0.86. The SDK 54 documentation URL in `AGENTS.md` redirects to the latest reference. The implementation review used Expo's archived SDK 54 source, its SDK 57 safe-area reference, and the React Native 0.86 keyboard documentation. [Archived SDK 54 reference](https://raw.githubusercontent.com/expo/expo/sdk-54/docs/pages/versions/v54.0.0/index.mdx) · [Expo SDK 57 safe areas](https://docs.expo.dev/versions/v57.0.0/sdk/safe-area-context/) · [KeyboardAvoidingView](https://reactnative.dev/docs/0.86/keyboardavoidingview)

Used `charles-unslop` after capturing the original Expo login at 390 and 768 px. The new screen uses the Web wordmark, coastal image and forest-green controls. It keeps the existing Laravel sign-in and platform token storage. `npm run typecheck` and an Expo static Web export passed. `scripts/verify-field-browser.mjs` checked six widths and verified keyboard focus, password visibility, an incorrect-password response and authenticated navigation using API fixtures. Before and after screenshots are stored under the temporary `mangroscan-ui-refinement` directory. No physical device was attached during the pass.

## Confirmed field operations

The field screen uses assigned flights and the most recent pre-flight record. An operator confirms takeoff after a passed pre-flight checklist, confirms landing before completing the flight, then records the post-flight checklist before uploading captures. Aborted or failed flights can record post-flight checks. Capture uploads require a completed flight and the relevant permission. The upload queue reports transfer progress and server finalization. Browser-selected files are available for retry during the current browser session. The native picker retains its local file cache behavior.

Verification passed with npm typecheck, Expo lint, a static Web export, and the field browser script. The 390 and 768 px browser fixtures checked confirmation, a rejected completion leaving the flight active, post-flight ordering, real file selection, signed PUT, finalization, and the accessible 100% transfer indicator. Captures are stored under the temporary mangroscan-ui-refinement/after directory. Laravel Flight and Media feature tests separately passed 124 tests with 943 assertions and one skip. A native device was unavailable.
