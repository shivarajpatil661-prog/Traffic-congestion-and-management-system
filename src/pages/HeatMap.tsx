import { useTraffic } from "@/context/TrafficContext";
import { EDGES, LOCATIONS, POSITIONS } from "@/data/locations";
import { levelColor, levelFromScore } from "@/lib/traffic";
import { LevelChip } from "@/components/StatChip";
import { Flame } from "lucide-react";

export default function HeatMap() {
  const { stats } = useTraffic();
  const sorted = [...LOCATIONS].sort(
    (a, b) => stats[b].congestion_score - stats[a].congestion_score,
  );

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in-up">
      <div>
        <div className="text-xs tracking-[0.4em] text-neon-cyan/80">◢ HEAT MAP</div>
        <h1 className="text-3xl font-black flex items-center gap-2">
          <Flame className="h-7 w-7 text-neon-red" /> City Congestion Heatmap
        </h1>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <div className="panel p-4">
          <div className="aspect-square w-full max-w-2xl mx-auto">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <defs>
                <pattern id="hgrid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="hsl(var(--primary)/0.08)" strokeWidth="0.2" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#hgrid)" />
              {EDGES.map(([a, b], i) => {
                const A = POSITIONS[a];
                const B = POSITIONS[b];
                const avg = (stats[a].congestion_score + stats[b].congestion_score) / 2;
                const lvl = levelFromScore(avg);
                return (
                  <line
                    key={i}
                    x1={A.x}
                    y1={A.y}
                    x2={B.x}
                    y2={B.y}
                    stroke={levelColor(lvl)}
                    strokeWidth={0.7}
                    opacity={0.7}
                  />
                );
              })}
              {LOCATIONS.map((loc) => {
                const p = POSITIONS[loc];
                const s = stats[loc];
                const radius = 3 + (s.congestion_score / 100) * 8;
                return (
                  <g key={loc}>
                    <circle cx={p.x} cy={p.y} r={radius} fill={levelColor(s.level)} opacity={0.25}>
                      <animate attributeName="r" values={`${radius};${radius + 2};${radius}`} dur="2.4s" repeatCount="indefinite" />
                    </circle>
                    <circle cx={p.x} cy={p.y} r={2} fill={levelColor(s.level)} />
                    <text x={p.x} y={p.y - 4} fontSize="2.2" textAnchor="middle" fill="hsl(var(--foreground))">
                      {loc}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="panel p-4 space-y-2">
          <div className="text-xs tracking-[0.3em] text-neon-cyan/80 mb-2">RANKED HOTSPOTS</div>
          {sorted.map((loc, i) => {
            const s = stats[loc];
            return (
              <div key={loc} className="flex items-center justify-between p-3 rounded bg-secondary/40 border border-border/30">
                <div className="flex items-center gap-3">
                  <span className="text-neon-cyan font-mono text-xs">#{i + 1}</span>
                  <div>
                    <div className="font-bold tracking-wider text-sm">{loc}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {s.vehicle_count} vehicles · {s.waiting_time}s wait
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold">{s.congestion_score}</div>
                  <LevelChip level={s.level} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}