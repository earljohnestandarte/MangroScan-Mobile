import { mapRemoteMissionPackage } from "./missionMappers";
import { supabase } from "./supabaseClient";
import type { RemoteMissionPackage } from "../types/domain";

export const missionRepository = {
  async listAssignedPackages(): Promise<RemoteMissionPackage[]> {
    const { data, error } = await supabase.rpc("get_mobile_assigned_mission_packages", {
      p_mission_id: undefined,
    });
    if (error) throw error;
    return (Array.isArray(data) ? data : []).map(mapRemoteMissionPackage);
  },

  async getAssignedPackage(missionId: string): Promise<RemoteMissionPackage> {
    const { data, error } = await supabase.rpc("get_mobile_assigned_mission_packages", {
      p_mission_id: missionId,
    });
    if (error) throw error;
    const first = Array.isArray(data) ? data[0] : null;
    if (!first) throw new Error("This mission is no longer assigned or available.");
    return mapRemoteMissionPackage(first);
  },

  async recordDownload(missionId: string): Promise<void> {
    const { error } = await supabase.rpc("record_mobile_mission_download", {
      p_mission: missionId,
      p_client_metadata: {
        client: "mangroscan-mobile",
        downloaded_at: new Date().toISOString(),
      },
    });
    if (error) throw error;
  },
};
