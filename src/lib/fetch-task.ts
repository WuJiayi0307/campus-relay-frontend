import { api, ApiError } from "./backend-api";
import type { RelayTask } from "./campus";
import locationZones from "./data/location_zones.json";
import { taskFromApi } from "../../miniprogram/utils/relay-data";

export async function fetchTask(id: string): Promise<RelayTask | null> {
  if (!/^[1-9][0-9]*$/.test(id)) return null;
  try {
    const data = await api<{ tasks: Parameters<typeof taskFromApi>[0][] }>("/client-state?task_id=" + id, { authenticated: false });
    if (!data.tasks[0]) return null;
    const zone = (locationZones as Record<string, string>)[String(data.tasks[0].pickup_location_id)] ?? "";
    return taskFromApi(data.tasks[0], zone, () => "") as RelayTask;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
