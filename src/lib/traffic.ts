import { DATASET, EDGES, LOCATIONS, LocationName, neighbors } from "@/data/locations";

export type TrafficLevel = "Clear" | "Medium" | "Heavy";

export const ROAD_DIRECTIONS = ["North", "South", "East", "West"] as const;
export type RoadDirection = (typeof ROAD_DIRECTIONS)[number];

export type SignalPhase = "GREEN" | "YELLOW" | "RED";

export interface DirectionSignal {
  status: SignalPhase;
  remaining: number;
}

export interface LiveStats {
  location: LocationName;
  vehicle_count: number;
  average_speed: number;
  lane_occupancy: number;
  waiting_time: number;
  flow_rate: number;
  congestion_score: number;
  level: TrafficLevel;
  signal_time: number; // dynamic
  signal_status: SignalPhase;
  signal_remaining: number;
  direction_signals: Record<RoadDirection, DirectionSignal>;
  cars: number;
  bikes: number;
  buses: number;
  trucks: number;
}

export function computeCongestion(r: {
  vehicle_count: number;
  lane_occupancy: number;
  waiting_time: number;
}): number {
  // congestion_score = vehicle_count*0.5 + lane_occupancy*0.3 + waiting_time*0.2
  return r.vehicle_count * 0.5 + r.lane_occupancy * 0.3 + r.waiting_time * 0.2;
}

export function levelFromScore(score: number): TrafficLevel {
  if (score < 30) return "Clear";
  if (score < 60) return "Medium";
  return "Heavy";
}

export function signalDurationFor(level: TrafficLevel): number {
  if (level === "Heavy") return 60;
  if (level === "Medium") return 40;
  return 20;
}

export function levelColor(level: TrafficLevel): string {
  if (level === "Clear") return "hsl(var(--neon-green))";
  if (level === "Medium") return "hsl(var(--neon-amber))";
  return "hsl(var(--neon-red))";
}

export function levelClass(level: TrafficLevel): string {
  if (level === "Clear") return "text-neon-green";
  if (level === "Medium") return "text-neon-amber";
  return "text-neon-red";
}

/** Per-direction congestion from junction dataset row (dataset has no direction field). */
export function directionCongestion(
  row: { vehicle_count: number; lane_occupancy: number; waiting_time: number },
  loc: LocationName,
  dir: RoadDirection,
): number {
  const seed = LOCATIONS.indexOf(loc) * 4 + ROAD_DIRECTIONS.indexOf(dir);
  const laneFactor = 0.78 + ((Math.sin(seed * 12.9898) + 1) / 2) * 0.44;
  const waitFactor = 0.82 + ((Math.sin(seed * 78.233 + 1) + 1) / 2) * 0.36;
  return computeCongestion({
    vehicle_count: row.vehicle_count,
    lane_occupancy: row.lane_occupancy * laneFactor,
    waiting_time: row.waiting_time * waitFactor,
  });
}

/** Pick a representative dataset row for a junction (deterministic by tick). */
export function sampleRow(loc: LocationName, tick: number) {
  const arr = DATASET[loc] ?? [];
  if (arr.length === 0) {
    return {
      vehicle_count: 30,
      average_speed: 35,
      lane_occupancy: 30,
      flow_rate: 800,
      time_of_day: "morning" as const,
      waiting_time: 20,
      traffic_status: "Medium" as const,
      signal_time: 30,
    };
  }
  return arr[tick % arr.length];
}

const YELLOW_DURATION = 4;
const ALL_PHASES: SignalPhase[] = ["GREEN", "YELLOW", "RED"];

/** No color may appear on more than 2 of the 4 approaches at once. */
export function isValidPhaseAssignment(phases: SignalPhase[]): boolean {
  const counts = { GREEN: 0, YELLOW: 0, RED: 0 };
  for (const p of phases) counts[p]++;
  return counts.GREEN <= 2 && counts.YELLOW <= 2 && counts.RED <= 2;
}

function permuteMultiset(multiset: SignalPhase[]): SignalPhase[][] {
  const results: SignalPhase[][] = [];
  const seen = new Set<string>();
  function go(path: SignalPhase[], rest: SignalPhase[]) {
    if (rest.length === 0) {
      const key = path.join(",");
      if (!seen.has(key)) {
        seen.add(key);
        results.push([...path]);
      }
      return;
    }
    for (let i = 0; i < rest.length; i++) {
      go([...path, rest[i]], [...rest.slice(0, i), ...rest.slice(i + 1)]);
    }
  }
  go([], multiset);
  return results;
}

function buildValidJunctionSteps(): Record<RoadDirection, SignalPhase>[] {
  const steps: Record<RoadDirection, SignalPhase>[] = [];
  const seen = new Set<string>();
  const multisets: SignalPhase[][] = [];

  // 2 + 1 + 1 — three colors (e.g. red, green, yellow, green)
  for (const dup of ALL_PHASES) {
    const others = ALL_PHASES.filter((p) => p !== dup);
    multisets.push([dup, dup, others[0], others[1]]);
  }
  // 2 + 2 — two pairs (e.g. green, green, red, red)
  multisets.push(["GREEN", "GREEN", "RED", "RED"]);
  multisets.push(["GREEN", "GREEN", "YELLOW", "YELLOW"]);
  multisets.push(["YELLOW", "YELLOW", "RED", "RED"]);

  for (const ms of multisets) {
    for (const perm of permuteMultiset(ms)) {
      if (!isValidPhaseAssignment(perm)) continue;
      const key = perm.join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      steps.push(
        Object.fromEntries(ROAD_DIRECTIONS.map((dir, i) => [dir, perm[i]])) as Record<
          RoadDirection,
          SignalPhase
        >,
      );
    }
  }
  return steps;
}

/** Valid patterns only: max 2 roads share the same color (e.g. R,G,Y,G — never R,G,G,G). */
export const VALID_JUNCTION_STEPS = buildValidJunctionSteps();

export type JunctionSignalState = {
  stepIndex: number;
  remaining: number;
  greenDuration: number;
};

export function initialJunctionSignals(): Record<LocationName, JunctionSignalState> {
  const n = VALID_JUNCTION_STEPS.length || 1;
  return Object.fromEntries(
    LOCATIONS.map((loc, i) => [
      loc,
      {
        stepIndex: i % n,
        remaining: 8 + (i % 5) * 3,
        greenDuration: 20,
      },
    ]),
  ) as Record<LocationName, JunctionSignalState>;
}

export function advanceJunctionSignal(state: JunctionSignalState, greenDuration: number): void {
  const n = VALID_JUNCTION_STEPS.length || 1;
  state.greenDuration = greenDuration;
  state.remaining -= 1;
  if (state.remaining > 0) return;
  state.stepIndex = (state.stepIndex + 1) % n;
  state.remaining = state.greenDuration;
}

export function directionSignalsFromJunction(
  state: JunctionSignalState,
): Record<RoadDirection, DirectionSignal> {
  const step = VALID_JUNCTION_STEPS[state.stepIndex % VALID_JUNCTION_STEPS.length];
  const out = {} as Record<RoadDirection, DirectionSignal>;
  for (const dir of ROAD_DIRECTIONS) {
    const status = step[dir];
    const i = ROAD_DIRECTIONS.indexOf(dir);
    const remaining =
      status === "GREEN"
        ? state.remaining
        : status === "YELLOW"
          ? Math.min(YELLOW_DURATION, state.remaining)
          : state.greenDuration + i * 4 + 2;
    out[dir] = { status, remaining };
  }
  return out;
}

/** Compact per-approach phases for tables (e.g. "N:G S:R E:Y W:G"). */
export function formatDirectionSignalsShort(
  directions: Record<RoadDirection, DirectionSignal>,
): string {
  return ROAD_DIRECTIONS.map((d) => `${d[0]}:${directions[d].status[0]}`).join(" ");
}

export function signalPhaseDotClass(status: SignalPhase): string {
  if (status === "GREEN") return "bg-neon-green";
  if (status === "YELLOW") return "bg-neon-amber";
  return "bg-neon-red";
}

export function summarizeJunctionSignal(
  directions: Record<RoadDirection, DirectionSignal>,
): { status: SignalPhase; remaining: number } {
  const order: SignalPhase[] = ["GREEN", "YELLOW", "RED"];
  for (const phase of order) {
    const matching = ROAD_DIRECTIONS.filter((d) => directions[d].status === phase);
    if (matching.length > 0) {
      return {
        status: phase,
        remaining: Math.max(...matching.map((d) => directions[d].remaining)),
      };
    }
  }
  return { status: "RED", remaining: 0 };
}

export function vehicleBreakdown(total: number, seed: number) {
  // Deterministic pseudo-split
  const r = (n: number) => ((Math.sin(seed * 9301 + n * 49297) + 1) / 2);
  const carP = 0.55 + r(1) * 0.1;
  const bikeP = 0.2 + r(2) * 0.1;
  const busP = 0.08 + r(3) * 0.05;
  const cars = Math.round(total * carP);
  const bikes = Math.round(total * bikeP);
  const buses = Math.round(total * busP);
  const trucks = Math.max(0, total - cars - bikes - buses);
  return { cars, bikes, buses, trucks };
}

/** Dijkstra shortest path by km (geometric shortest). */
export function shortestPath(src: LocationName, dst: LocationName): LocationName[] {
  return dijkstra(src, dst, () => 1);
}

/** Best path by congestion-weighted travel cost. */
export function bestPath(
  src: LocationName,
  dst: LocationName,
  scores: Record<LocationName, number>,
): LocationName[] {
  return dijkstra(src, dst, (from, to, km) => {
    // weighted by avg congestion + distance
    const c = (scores[from] + scores[to]) / 2;
    return km * (1 + c / 40);
  });
}

function dijkstra(
  src: LocationName,
  dst: LocationName,
  weight: (from: LocationName, to: LocationName, km: number) => number,
): LocationName[] {
  const dist: Record<string, number> = {};
  const prev: Record<string, LocationName | null> = {};
  const visited = new Set<LocationName>();
  for (const l of LOCATIONS) {
    dist[l] = Infinity;
    prev[l] = null;
  }
  dist[src] = 0;
  const queue: LocationName[] = [...LOCATIONS];
  while (queue.length) {
    queue.sort((a, b) => dist[a] - dist[b]);
    const u = queue.shift()!;
    if (u === dst) break;
    if (dist[u] === Infinity) break;
    visited.add(u);
    for (const { to, km } of neighbors(u)) {
      if (visited.has(to)) continue;
      const alt = dist[u] + weight(u, to, km);
      if (alt < dist[to]) {
        dist[to] = alt;
        prev[to] = u;
      }
    }
  }
  const path: LocationName[] = [];
  let cur: LocationName | null = dst;
  while (cur) {
    path.unshift(cur);
    cur = prev[cur];
  }
  if (path[0] !== src) return [];
  return path;
}

/** Find K alternative paths via Yen-lite (remove edges & rerun). */
export function alternativeRoutes(
  src: LocationName,
  dst: LocationName,
  scores: Record<LocationName, number>,
  k = 3,
): LocationName[][] {
  const results: LocationName[][] = [];
  const seen = new Set<string>();

  const base = bestPath(src, dst, scores);
  if (base.length) {
    results.push(base);
    seen.add(base.join("→"));
  }

  for (let i = 0; i < base.length - 1 && results.length < k; i++) {
    const skipFrom = base[i];
    const skipTo = base[i + 1];
    const path = dijkstra(src, dst, (from, to, km) => {
      if (
        (from === skipFrom && to === skipTo) ||
        (from === skipTo && to === skipFrom)
      ) {
        return Infinity;
      }
      const c = (scores[from] + scores[to]) / 2;
      return km * (1 + c / 40);
    });
    const key = path.join("→");
    if (path.length && !seen.has(key)) {
      results.push(path);
      seen.add(key);
    }
  }
  return results;
}

export function pathDistance(path: LocationName[]): number {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const edge = EDGES.find(
      ([a, b]) =>
        (a === path[i] && b === path[i + 1]) ||
        (b === path[i] && a === path[i + 1]),
    );
    if (edge) total += edge[2];
  }
  return total;
}

export function pathCongestion(
  path: LocationName[],
  scores: Record<LocationName, number>,
): number {
  if (!path.length) return 0;
  return path.reduce((s, p) => s + scores[p], 0) / path.length;
}

/** Estimated travel time minutes: distance / avg-speed * congestion penalty */
export function travelTimeMinutes(distanceKm: number, congestion: number): number {
  const baseSpeed = 40; // km/h
  const penalty = 1 + congestion / 50;
  const hours = (distanceKm / baseSpeed) * penalty;
  return Math.round(hours * 60);
}