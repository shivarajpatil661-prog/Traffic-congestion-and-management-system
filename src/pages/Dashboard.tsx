import { useTraffic } from "@/context/TrafficContext";
import { LOCATIONS } from "@/data/locations";
import { formatDirectionSignalsShort, ROAD_DIRECTIONS, signalPhaseDotClass } from "@/lib/traffic";
import { LevelChip } from "@/components/StatChip";
import { Activity, Car, Gauge, TimerReset } from "lucide-react";

export default function Dashboard() {
  const { stats } = useTraffic();
  const totalVehicles = LOCATIONS.reduce((s, l) => s + stats[l].vehicle_count, 0);
  const activeSignals = LOCATIONS.filter((l) =>
    Object.values(stats[l].direction_signals).some((d) => d.status === "GREEN"),
  ).length;
  const heavy = LOCATIONS.filter((l) => stats[l].level === "Heavy").length;
  const avgScore = (
    LOCATIONS.reduce((s, l) => s + stats[l].congestion_score, 0) / LOCATIONS.length
  ).toFixed(1);
  const congestionPct = Math.round((heavy / LOCATIONS.length) * 100);

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in-up">
      <div>
        <div className="text-xs tracking-[0.4em] text-neon-cyan/80">◢ LIVE OPS</div>
        <h1 className="text-3xl font-black">Traffic Dashboard</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard icon={<Car className="h-4 w-4" />} label="Total Vehicles" value={totalVehicles} accent="cyan" />
        <SummaryCard
          icon={<Activity className="h-4 w-4" />}
          label="Junctions w/ Green"
          value={`${activeSignals}/10`}
          accent="green"
        />
        <SummaryCard icon={<Gauge className="h-4 w-4" />} label="System Congestion" value={`${congestionPct}%`} accent="amber" />
        <SummaryCard icon={<TimerReset className="h-4 w-4" />} label="Avg Score" value={avgScore} accent="cyan" />
      </div>

      <div className="panel p-4">
        <h2 className="text-xs tracking-[0.3em] text-neon-cyan/80 mb-4">JUNCTION TELEMETRY</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] tracking-widest text-muted-foreground border-b border-border/40">
                <th className="py-2 px-2">JUNCTION</th>
                <th className="px-2">VEHICLES</th>
                <th className="px-2">SCORE</th>
                <th className="px-2">LEVEL</th>
                <th className="px-2">SIGNALS (N/S/E/W)</th>
                <th className="px-2">SPEED</th>
                <th className="px-2">WAIT</th>
              </tr>
            </thead>
            <tbody>
              {LOCATIONS.map((loc) => {
                const s = stats[loc];
                return (
                  <tr key={loc} className="border-b border-border/20 hover:bg-secondary/40 transition">
                    <td className="py-2 px-2 font-bold tracking-wider">{loc}</td>
                    <td className="px-2">{s.vehicle_count}</td>
                    <td className="px-2 font-mono">{s.congestion_score}</td>
                    <td className="px-2">
                      <LevelChip level={s.level} />
                    </td>
                    <td className="px-2">
                      <div className="flex items-center gap-2 mb-1">
                        {ROAD_DIRECTIONS.map((dir) => (
                          <span
                            key={dir}
                            title={`${dir}: ${s.direction_signals[dir].status}`}
                            className={`h-2 w-2 rounded-full ${signalPhaseDotClass(s.direction_signals[dir].status)}`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground tracking-wide">
                        {formatDirectionSignalsShort(s.direction_signals)}
                      </span>
                    </td>
                    <td className="px-2">{s.average_speed} km/h</td>
                    <td className="px-2">{s.waiting_time}s</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent: "cyan" | "green" | "amber";
}) {
  const map = {
    cyan: "text-neon-cyan",
    green: "text-neon-green",
    amber: "text-neon-amber",
  } as const;
  return (
    <div className="panel panel-hover p-4">
      <div className={`flex items-center gap-2 text-[10px] tracking-[0.25em] ${map[accent]}`}>
        {icon} {label.toUpperCase()}
      </div>
      <div className="text-3xl font-black mt-2">{value}</div>
    </div>
  );
}
