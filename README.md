# MangroScan Field Mobile

Field execution is lifecycle-gated by the shared Supabase project: only approved assigned revisions are downloadable; required preflight completion queues an automatic start; only an approved `in_progress` flight can complete; and media readiness is calculated after server synchronization. The full lifecycle is documented in `../MangroScan Web/docs/OPERATIONAL_LIFECYCLE.md`.

Expo/React Native field client for the canonical MangroScan Supabase project. It does not call the web app, an AI proxy, a private-network URL, or a custom `/api/v1` service.

## Setup

Requirements: Node.js 20+, npm, Expo tooling, and an Android emulator/device or iOS simulator/device.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set the public Supabase project URL and publishable/anon key used by MangroScan Web.
4. Restart Expo after any environment change: `npx expo start --clear`.
5. Sign in online with an active MangroScan account and download at least one assigned mission.

Do not use a Supabase service-role key in this app. Authorization is enforced by Supabase Auth, canonical roles/permissions, RPC checks, RLS, and Storage policies.

The web target uses Expo SQLite's WebAssembly worker. Keep `wasm` in
`metro.config.js` asset extensions and retain the cross-origin isolation
headers configured for `expo-router` in `app.json`; both are required for
SQLite in a browser.

## Offline behavior

- Auth sessions are kept in native SecureStore. A cached profile is accepted offline only when that user has downloaded mission data.
- Mission packages, flights, checklist templates/records, validation drafts, media metadata, outbox mutations, retries, and sync metadata are stored in SQLite.
- Picked media is copied from temporary picker/cache URIs into the app document directory before it is queued.
- Mutations use stable UUIDs and dedupe keys. Sync is serialized, retries are idempotent, and media uses Supabase resumable TUS uploads.
- Server changes are pulled only after queued work is pushed. Unsynced local entities are not overwritten.
- Checklist and validation timestamp conflicts are surfaced in Sync Center for manual review.

Signing out removes the cached authorization profile. Removing a mission download is refused while that mission has unsynchronized work.

## Commands

```bash
npm run typecheck
npm run lint
npm test
npx expo export --platform android
```

## Server contract

The web repository migration `20260728000400_mobile_field_integration.sql` adds mobile-safe checklist templates, idempotency fields, media metadata, RLS/Storage policies, and these authenticated RPCs:

- `get_mobile_assigned_mission_packages`
- `upsert_mobile_flight_checklist`
- `register_mobile_media_asset`
- `upsert_mobile_ground_truth_record`

The mobile client continues to use the existing canonical mission, site, flight, media, validation, species, organization, user, role, and permission tables.

## Operational notes

- The configured mobile file limit cannot exceed the Supabase project-wide Storage upload limit.
- SHA-256 is calculated locally for files up to 20 MB. Larger files omit the checksum to avoid loading the full payload into memory.
- Local media is retained after a successful upload until the user explicitly removes its queue record. The web Storage object and database record are retained.
- An authenticated field user must have the relevant canonical permissions and mission/flight assignment; otherwise RLS correctly rejects the operation.
