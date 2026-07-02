import { useTraffic } from "@/context/TrafficContext";
import { LOCATIONS } from "@/data/locations";
import { LevelChip } from "@/components/StatChip";
import { Download, FileText, Lock, Printer } from "lucide-react";
import { Navigate } from "react-router-dom";

export default function Reports() {
  const { stats, isAdmin } = useTraffic();

  if (!isAdmin) {
    return (
      <div className="p-8">
        <div className="panel p-6 max-w-md mx-auto text-center space-y-3">
          <Lock className="h-8 w-8 text-neon-red mx-auto" />
          <div className="font-bold tracking-wider">ADMIN ACCESS REQUIRED</div>
          <p className="text-sm text-muted-foreground">Please log in as admin to view reports.</p>
          <Navigate to="/admin" replace />
        </div>
      </div>
    );
  }

  const sorted = [...LOCATIONS].sort(
    (a, b) => stats[b].congestion_score - stats[a].congestion_score,
  );
  const totalVehicles = LOCATIONS.reduce((s, l) => s + stats[l].vehicle_count, 0);
  const avgScore = (
    LOCATIONS.reduce((s, l) => s + stats[l].congestion_score, 0) / LOCATIONS.length
  ).toFixed(1);

  const downloadCSV = () => {
    const rows = [
      ["Location", "Vehicles", "Avg Speed", "Lane Occupancy", "Wait", "Score", "Level"],
      ...LOCATIONS.map((l) => {
        const s = stats[l];
        return [
          l,
          s.vehicle_count,
          s.average_speed,
          s.lane_occupancy,
          s.waiting_time,
          s.congestion_score,
          s.level,
        ];
      }),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-tms-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in-up">
      <div className="flex justify-between items-end flex-wrap gap-4">
        <div>
          <div className="text-xs tracking-[0.4em] text-neon-green/80">◢ ADMIN REPORTS</div>
          <h1 className="text-3xl font-black flex items-center gap-2">
            <FileText className="h-7 w-7 text-neon-green" /> Congestion Analysis
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={downloadCSV}
            className="h-10 px-4 rounded-md bg-neon-green/15 border border-neon-green/40 text-neon-green text-xs tracking-widest uppercase flex items-center gap-2 hover:bg-neon-green/25"
          >
            <Download className="h-4 w-4" /> CSV
          </button>
          <button
            onClick={() => window.print()}
            className="h-10 px-4 rounded-md bg-secondary border border-border text-xs tracking-widest uppercase flex items-center gap-2 hover:bg-secondary/70"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card label="Junctions monitored" value={LOCATIONS.length.toString()} />
        <Card label="Total live vehicles" value={totalVehicles.toString()} />
        <Card label="Average score" value={avgScore} />
      </div>

      <div className="panel p-4">
        <h2 className="text-xs tracking-[0.3em] text-neon-cyan/80 mb-3">DETAILED REPORT</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] tracking-widest text-muted-foreground border-b border-border/40">
                <th className="py-2 px-2">RANK</th>
                <th className="px-2">LOCATION</th>
                <th className="px-2">VEHICLES</th>
                <th className="px-2">SPEED</th>
                <th className="px-2">OCCUPANCY</th>
                <th className="px-2">WAIT</th>
                <th className="px-2">SCORE</th>
                <th className="px-2">LEVEL</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((loc, i) => {
                const s = stats[loc];
                return (
                  <tr key={loc} className="border-b border-border/20">
                    <td className="py-2 px-2 text-neon-cyan font-mono">#{i + 1}</td>
                    <td className="px-2 font-bold">{loc}</td>
                    <td className="px-2">{s.vehicle_count}</td>
                    <td className="px-2">{s.average_speed} km/h</td>
                    <td className="px-2">{s.lane_occupancy}%</td>
                    <td className="px-2">{s.waiting_time}s</td>
                    <td className="px-2 font-mono font-bold">{s.congestion_score}</td>
                    <td className="px-2"><LevelChip level={s.level} /></td>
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

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel p-4">
      <div className="text-[10px] tracking-[0.25em] text-muted-foreground">{label.toUpperCase()}</div>
      <div className="text-3xl font-black mt-1 text-neon-cyan">{value}</div>
    </div>
  );
}