import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { LOCATIONS, LocationName } from "@/data/locations";
import {
  advanceJunctionSignal,
  computeCongestion,
  directionSignalsFromJunction,
  initialJunctionSignals,
  levelFromScore,
  LiveStats,
  ROAD_DIRECTIONS,
  sampleRow,
  signalDurationFor,
  SignalPhase,
  summarizeJunctionSignal,
  vehicleBreakdown,
} from "@/lib/traffic";

interface TrafficContextValue {
  stats: Record<LocationName, LiveStats>;
  scores: Record<LocationName, number>;
  tick: number;
  isAdmin: boolean;
  loginAdmin: (u: string, p: string) => boolean;
  logoutAdmin: () => void;
  emergencyRoute: LocationName[];
  setEmergencyRoute: (r: LocationName[]) => void;
  isAmbulanceDriver: boolean;
  ambulanceDriverName: string | null;
  loginAmbulanceDriver: (u: string, p: string) => boolean;
  logoutAmbulanceDriver: () => void;
  forceSignal: (loc: LocationName, status: "GREEN" | "RED" | null) => void;
  forced: Partial<Record<LocationName, "GREEN" | "RED" | null>>;
}

const TrafficContext = createContext<TrafficContextValue | null>(null);

const AMBULANCE_DRIVER_PASSWORD = "driver@123";

export function TrafficProvider({ children }: { children: React.ReactNode }) {
  const [tick, setTick] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAmbulanceDriver, setIsAmbulanceDriver] = useState(false);
  const [ambulanceDriverName, setAmbulanceDriverName] = useState<string | null>(null);
  const [emergencyRoute, setEmergencyRouteState] = useState<LocationName[]>([]);

  const setEmergencyRoute = useCallback(
    (r: LocationName[]) => {
      if (!isAmbulanceDriver) return;
      setEmergencyRouteState(r);
    },
    [isAmbulanceDriver],
  );
  const [forced, setForced] = useState<Partial<Record<LocationName, "GREEN" | "RED" | null>>>({});
  const junctionRef = useRef(initialJunctionSignals());

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const stats = useMemo(() => {
    const out = {} as Record<LocationName, LiveStats>;
    for (const loc of LOCATIONS) {
      const row = sampleRow(loc, Math.floor(tick / 5));
      const score = computeCongestion(row);
      const level = levelFromScore(score);
      const duration = signalDurationFor(level);
      const onEmergency = emergencyRoute.includes(loc);
      const forcedVal = forced[loc];

      const junction = junctionRef.current[loc];
      advanceJunctionSignal(junction, duration);
      let direction_signals = directionSignalsFromJunction(junction);

      if (onEmergency || forcedVal === "GREEN") {
        direction_signals = Object.fromEntries(
          ROAD_DIRECTIONS.map((dir) => [dir, { status: "GREEN" as SignalPhase, remaining: 99 }]),
        ) as LiveStats["direction_signals"];
      } else if (forcedVal === "RED") {
        direction_signals = Object.fromEntries(
          ROAD_DIRECTIONS.map((dir) => [dir, { status: "RED" as SignalPhase, remaining: 99 }]),
        ) as LiveStats["direction_signals"];
      }

      const summary = summarizeJunctionSignal(direction_signals);
      const breakdown = vehicleBreakdown(row.vehicle_count, tick + LOCATIONS.indexOf(loc));

      out[loc] = {
        location: loc,
        vehicle_count: row.vehicle_count,
        average_speed: Math.round(row.average_speed * 10) / 10,
        lane_occupancy: Math.round(row.lane_occupancy * 10) / 10,
        waiting_time: Math.round(row.waiting_time * 10) / 10,
        flow_rate: row.flow_rate,
        congestion_score: Math.round(score * 10) / 10,
        level,
        signal_time: duration,
        signal_status: summary.status,
        signal_remaining: summary.remaining,
        direction_signals,
        ...breakdown,
      };
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, emergencyRoute, forced]);

  const scores = useMemo(() => {
    const o = {} as Record<LocationName, number>;
    for (const l of LOCATIONS) o[l] = stats[l].congestion_score;
    return o;
  }, [stats]);

  const value: TrafficContextValue = {
    stats,
    scores,
    tick,
    isAdmin,
    loginAdmin: (u, p) => {
      if (u === "admin" && p === "admin@123") {
        setIsAdmin(true);
        return true;
      }
      return false;
    },
    logoutAdmin: () => setIsAdmin(false),
    emergencyRoute,
    setEmergencyRoute,
    isAmbulanceDriver,
    ambulanceDriverName,
    loginAmbulanceDriver: (u, p) => {
      if (p === AMBULANCE_DRIVER_PASSWORD && u.trim().length > 0) {
        setIsAmbulanceDriver(true);
        setAmbulanceDriverName(u.trim());
        return true;
      }
      return false;
    },
    logoutAmbulanceDriver: () => {
      setIsAmbulanceDriver(false);
      setAmbulanceDriverName(null);
      setEmergencyRouteState([]);
    },
    forceSignal: (loc, status) => setForced((f) => ({ ...f, [loc]: status })),
    forced,
  };

  return <TrafficContext.Provider value={value}>{children}</TrafficContext.Provider>;
}

export function useTraffic() {
  const ctx = useContext(TrafficContext);
  if (!ctx) throw new Error("useTraffic must be used within TrafficProvider");
  return ctx;
}