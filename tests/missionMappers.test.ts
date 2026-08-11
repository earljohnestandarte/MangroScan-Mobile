import { describe, expect, it } from "vitest";
import { mapRemoteMissionPackage } from "../services/missionMappers";

describe("mission package mapping", () => {
  it("maps canonical RPC JSON into a downloadable field package", () => {
    const result = mapRemoteMissionPackage({
      mission: {
        mission_id: "mission-1",
        mission_code: "MS-01",
        title: "Coast survey",
        status: "planned",
        updated_at: "2026-01-01T00:00:00Z",
      },
      site: { site_id: "site-1", name: "Delta", latitude: -8.1, longitude: 115.2 },
      team: [{ user_id: "pilot-1", display_name: "Pilot", team_role: "pilot" }],
      flights: [{
        flight_session_id: "flight-1",
        sortie_code: "S-01",
        status: "planned",
        quality_status: "pending",
        updated_at: "2026-01-01T00:00:00Z",
      }],
      checklist_templates: [{
        template_id: "template-1",
        organization_id: "org-1",
        checklist_type: "pre_flight",
        template_code: "pre",
        name: "Pre-flight",
        version: 1,
        items: [{ key: "battery_ok", label: "Battery OK", required: true }],
        updated_at: "2026-01-01T00:00:00Z",
      }],
      mission_revision: 42,
    });
    expect(result.mission.id).toBe("mission-1");
    expect(result.mission.assignedPilot).toBe("Pilot");
    expect(result.flights[0]?.id).toBe("flight-1");
    expect(result.checklistTemplates[0]?.items[0]?.required).toBe(true);
    expect(result.mission.missionRevision).toBe(42);
  });
});
