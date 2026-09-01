import * as dronesApi from "../src/api/endpoints/drones";
import * as missionsApi from "../src/api/endpoints/missions";
import * as sitesApi from "../src/api/endpoints/sites";
import * as syncApi from "../src/api/endpoints/sync";
import { mapFlightSession, mapMission } from "../src/api/mappers/mission";
import type { DroneResourceWire, SurveySiteResourceWire } from "../src/api/types";
import type { FieldUser, FlightSession, Mission } from "../types/domain";

export interface DownloadedFieldWork {
  missions: Mission[];
  flights: FlightSession[];
}

async function safeList<T>(fetcher: () => Promise<T[]>): Promise<T[]> {
  try {
    return await fetcher();
  } catch {
    return [];
  }
}

export async function downloadFieldWork(user: FieldUser): Promise<DownloadedFieldWork> {
  const bootstrapResult = await syncApi.bootstrap();
  const bundle = bootstrapResult.data;

  const [sites, drones] = await Promise.all([safeList(sitesApi.listSites), safeList(dronesApi.listDrones)]);
  const siteMap = new Map<string, SurveySiteResourceWire>(sites.map((site) => [site.site_id, site]));
  const droneMap = new Map<string, DroneResourceWire>(drones.map((drone) => [drone.drone_id, drone]));

  const flights = bundle.flights.map((flight) => mapFlightSession(flight, droneMap.get(flight.drone_id), user.fullName));

  const missions = await Promise.all(
    bundle.missions.map(async (missionWire) => {
      const missionFlights = bundle.flights.filter((flight) => flight.mission_id === missionWire.mission_id);
      let team: Awaited<ReturnType<typeof missionsApi.getMission>>["team"] = [];
      try {
        const detail = await missionsApi.getMission(missionWire.mission_id);
        team = detail.team;
      } catch {
        team = [];
      }
      return mapMission(missionWire, {
        site: siteMap.get(missionWire.site_id),
        team,
        missionFlights,
        drones: droneMap,
        currentUserId: user.id,
        currentUserName: user.fullName,
      });
    })
  );

  return { missions, flights };
}
