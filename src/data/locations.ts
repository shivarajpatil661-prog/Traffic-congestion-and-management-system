import dataset from "./trafficDataset.json";

export type LocationName =
  | "KR Puram"
  | "Electronic City"
  | "Hebbal"
  | "Whitefield"
  | "Marathahalli"
  | "Majestic"
  | "Indiranagar"
  | "Kundalahalli"
  | "Silk Board"
  | "MG Road";

export const LOCATIONS: LocationName[] = [
  "KR Puram",
  "Electronic City",
  "Hebbal",
  "Whitefield",
  "Marathahalli",
  "Majestic",
  "Indiranagar",
  "Kundalahalli",
  "Silk Board",
  "MG Road",
];

// Approx positions on a 100x100 canvas (city map of Bangalore-ish layout)
export const POSITIONS: Record<LocationName, { x: number; y: number }> = {
  Hebbal: { x: 50, y: 12 },
  "KR Puram": { x: 78, y: 32 },
  Whitefield: { x: 92, y: 48 },
  Kundalahalli: { x: 80, y: 55 },
  Marathahalli: { x: 72, y: 65 },
  Indiranagar: { x: 55, y: 50 },
  "MG Road": { x: 42, y: 58 },
  Majestic: { x: 22, y: 55 },
  "Silk Board": { x: 50, y: 82 },
  "Electronic City": { x: 35, y: 95 },
};

// Edges in km (approximate driving distance)
export const EDGES: Array<[LocationName, LocationName, number]> = [
  ["Hebbal", "KR Puram", 9],
  ["Hebbal", "Majestic", 11],
  ["KR Puram", "Whitefield", 10],
  ["KR Puram", "Marathahalli", 8],
  ["Whitefield", "Kundalahalli", 4],
  ["Kundalahalli", "Marathahalli", 5],
  ["Marathahalli", "Indiranagar", 9],
  ["Indiranagar", "MG Road", 4],
  ["MG Road", "Majestic", 5],
  ["MG Road", "Silk Board", 11],
  ["Indiranagar", "Silk Board", 12],
  ["Marathahalli", "Silk Board", 14],
  ["Silk Board", "Electronic City", 12],
  ["Majestic", "Silk Board", 13],
  ["Hebbal", "Indiranagar", 12],
];

export function neighbors(loc: LocationName): Array<{ to: LocationName; km: number }> {
  return EDGES.filter(([a, b]) => a === loc || b === loc).map(([a, b, km]) => ({
    to: a === loc ? b : a,
    km,
  }));
}

export type DatasetRow = {
  vehicle_count: number;
  average_speed: number;
  lane_occupancy: number;
  flow_rate: number;
  time_of_day: "morning" | "afternoon" | "evening" | "night";
  waiting_time: number;
  traffic_status: "Clear" | "Medium" | "Heavy";
  signal_time: number;
};

export const DATASET = dataset as Record<LocationName, DatasetRow[]>;