import { useMemo, useState } from "react";
import { LOCATIONS, LocationName, POSITIONS, EDGES } from "@/data/locations";
import { useTraffic } from "@/context/TrafficContext";
import {
  alternativeRoutes,
  bestPath,
  formatDirectionSignalsShort,
  levelClass,
  levelColor,
  levelFromScore,
  pathCongestion,
  pathDistance,
  ROAD_DIRECTIONS,
  shortestPath,
  signalPhaseDotClass,
  travelTimeMinutes,
} from "@/lib/traffic";
import { LevelChip } from "@/components/StatChip";
import { ArrowRight, Crosshair, MapPin, Navigation, Route as RouteIcon } from "lucide-react";

export default function RouteFinder() {
  const { stats, scores } = useTraffic();
  const [src, setSrc] = useState<LocationName>("Hebbal");
  const [dst, setDst] = useState<LocationName>("Electronic City");
  const [submitted, setSubmitted] = useState(true);

  const result = useMemo(() => {
    if (!submitted || src === dst) return null;
    const sp = shortestPath(src, dst);
    const best = bestPath(src, dst, scores);
    const alts = alternativeRoutes(src, dst, scores, 3);
    return {
      shortest: sp,
      best,
      alts: alts.filter((p) => p.join("→") !== best.join("→")),
    };
  }, [submitted, src, dst, scores]);

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in-up">
      <section className="panel relative overflow-hidden p-6 md:p-10">
        <div className="absolute inset-0 opacity-30 pointer-events-none"
             style={{ background: "var(--gradient-hero)" }} />
        <div className="relative z-10 grid md:grid-cols-[1fr_auto] gap-6 items-end">
          <div>
            <div className="text-xs tracking-[0.4em] text-neon-cyan/80 mb-2">
              ◢ TRFFIC CONGESTION MONITORING AND MANAGEMENT SYSTEM FOR URBAN ROADS
            </div>
            <h1 className="text-3xl md:text-5xl font-black leading-tight">
              <span className="text-foreground">Plan Your </span>
              <span className="text-neon-cyan">Smartest</span>
              <span className="text-foreground"> Route</span>
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl text-sm">
              AI-powered congestion scoring across 10 Bangalore junctions. Pick a source &
              destination to see the optimal path, alternatives, and live traffic stats.
            </p>
          </div>
          <div className="flex gap-3 text-xs">
            <div className="panel px-3 py-2"><div className="text-muted-foreground">Junctions</div><div className="text-neon-cyan text-xl font-bold">10</div></div>
            <div className="panel px-3 py-2"><div className="text-muted-foreground">Cameras</div><div className="text-neon-green text-xl font-bold">10</div></div>
            <div className="panel px-3 py-2"><div className="text-muted-foreground">Records</div><div className="text-neon-amber text-xl font-bold">10K</div></div>
          </div>
        </div>
      </section>

      <section className="panel p-5 md:p-6">
        <div className="grid md:grid-cols-[1fr_1fr_auto] gap-4 items-end">
          <LocationSelect label="Source" value={src} onChange={setSrc}
            icon={<Crosshair className="h-4 w-4 text-neon-cyan" />} />
          <LocationSelect label="Destination" value={dst} onChange={setDst}
            icon={<MapPin className="h-4 w-4 text-neon-green" />} />
          <button
            onClick={() => setSubmitted(true)}
            className="h-11 px-6 rounded-md bg-primary text-primary-foreground font-bold tracking-widest text-sm uppercase glow-cyan hover:brightness-110 transition flex items-center gap-2"
          >
            <Navigation className="h-4 w-4" /> Find Route
          </button>
        </div>
        {src === dst && (
          <p className="text-neon-amber text-xs mt-3 tracking-wider">
            ⚠ Source and destination cannot be the same.
          </p>
        )}
      </section>

      {result && src !== dst && (
        <section className="grid lg:grid-cols-[1fr_1.1fr] gap-6">
          <div className="space-y-4">
            <RouteCard title="🚀 Best Route" subtitle="Lowest congestion · AI optimized"
              path={result.best} scores={scores} highlighted />
            {result.shortest.join("→") !== result.best.join("→") && (
              <RouteCard title="📏 Shortest Route" subtitle="Fewest km, may be congested"
                path={result.shortest} scores={scores} />
            )}
            {result.alts.map((p, i) => (
              <RouteCard key={p.join("→")} title={`↪ Alternative ${i + 1}`}
                subtitle="Backup path" path={p} scores={scores} />
            ))}
          </div>

          <div className="panel p-4 relative overflow-hidden">
            <div className="text-xs tracking-[0.3em] text-neon-cyan/80 mb-3 flex items-center gap-2">
              <RouteIcon className="h-4 w-4" /> NETWORK MAP
            </div>
            <NetworkMap highlight={result.best} stats={stats} />
            <div className="flex flex-wrap gap-3 mt-4 text-xs text-muted-foreground">
              <Legend color="hsl(var(--neon-green))" label="Clear" />
              <Legend color="hsl(var(--neon-amber))" label="Medium" />
              <Legend color="hsl(var(--neon-red))" label="Heavy" />
              <Legend color="hsl(var(--neon-cyan))" label="Best route" dashed />
            </div>
          </div>
        </section>
      )}

      {result && (
        <section className="panel p-5">
          <h2 className="text-sm tracking-[0.3em] text-neon-cyan/80 mb-4">JUNCTIONS ON BEST ROUTE</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {result.best.map((loc) => {
              const s = stats[loc];
              return (
                <div key={loc} className="panel panel-hover p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-bold tracking-wider">{loc}</div>
                    <LevelChip level={s.level} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <Stat label="Vehicles" value={s.vehicle_count} />
                    <Stat label="Score" value={s.congestion_score} />
                    <Stat label="Wait" value={`${s.waiting_time}s`} />
                    <Stat label="Speed" value={`${s.average_speed} km/h`} />
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    {ROAD_DIRECTIONS.map((dir) => (
                      <span
                        key={dir}
                        title={`${dir}: ${s.direction_signals[dir].status}`}
                        className={`h-1.5 w-1.5 rounded-full ${signalPhaseDotClass(s.direction_signals[dir].status)}`}
                      />
                    ))}
                    <span className="text-[9px] font-mono text-muted-foreground ml-1">
                      {formatDirectionSignalsShort(s.direction_signals)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function LocationSelect({ label, value, onChange, icon }: {
  label: string; value: LocationName; onChange: (v: LocationName) => void; icon: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="text-[10px] tracking-[0.3em] text-muted-foreground mb-1.5 flex items-center gap-1.5">
        {icon} {label.toUpperCase()}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as LocationName)}
        className="w-full h-11 bg-input/60 border border-border/60 rounded-md px-3 text-sm focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition"
      >
        {LOCATIONS.map((l) => (
          <option key={l} value={l} className="bg-background">{l}</option>
        ))}
      </select>
    </label>
  );
}

function RouteCard({ title, subtitle, path, scores, highlighted }: {
  title: string; subtitle: string; path: LocationName[]; scores: Record<LocationName, number>; highlighted?: boolean;
}) {
  if (!path.length) return <div className="panel p-4 text-sm text-muted-foreground">No route available</div>;
  const dist = pathDistance(path);
  const cong = pathCongestion(path, scores);
  const time = travelTimeMinutes(dist, cong);
  const level = levelFromScore(cong);
  return (
    <div className={`panel p-4 space-y-3 ${highlighted ? "border-neon-cyan/60 glow-cyan" : "panel-hover"}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="font-bold tracking-wider">{title}</div>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </div>
        <LevelChip level={level} />
      </div>
      <div className="flex flex-wrap items-center gap-1 text-xs">
        {path.map((p, i) => (
          <span key={i} className="flex items-center gap-1">
            <span className="px-2 py-1 rounded bg-secondary/60 border border-border/40">{p}</span>
            {i < path.length - 1 && <ArrowRight className="h-3 w-3 text-neon-cyan" />}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/40">
        <Stat label="Distance" value={`${dist} km`} />
        <Stat label="Travel time" value={`${time} min`} />
        <Stat label="Avg score" value={cong.toFixed(1)} className={levelClass(level)} />
      </div>
    </div>
  );
}

function Stat({ label, value, className }: { label: string; value: string | number; className?: string }) {
  return (
    <div>
      <div className="text-[10px] tracking-widest text-muted-foreground uppercase">{label}</div>
      <div className={`text-sm font-bold ${className ?? ""}`}>{value}</div>
    </div>
  );
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="inline-block h-2 w-6"
        style={{ background: dashed ? "transparent" : color, borderTop: dashed ? `2px dashed ${color}` : "none" }} />
      {label}
    </span>
  );
}

function NetworkMap({ highlight, stats }: {
  highlight: LocationName[]; stats: ReturnType<typeof useTraffic>["stats"];
}) {
  const set = new Set<string>();
  for (let i = 0; i < highlight.length - 1; i++) set.add(`${highlight[i]}|${highlight[i + 1]}`);
  return (
    <div className="aspect-square w-full max-w-xl mx-auto relative">
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="hsl(var(--primary) / 0.08)" strokeWidth="0.2" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#grid)" />
        {EDGES.map(([a, b], i) => {
          const A = POSITIONS[a]; const B = POSITIONS[b];
          const isHi = set.has(`${a}|${b}`) || set.has(`${b}|${a}`);
          const avg = (stats[a].congestion_score + stats[b].congestion_score) / 2;
          const lvl = levelFromScore(avg);
          return (
            <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y}
              stroke={isHi ? "hsl(var(--neon-cyan))" : levelColor(lvl)}
              strokeWidth={isHi ? 1.2 : 0.5}
              strokeDasharray={isHi ? "1.5 1" : undefined}
              opacity={isHi ? 1 : 0.55} />
          );
        })}
        {Object.entries(POSITIONS).map(([name, p]) => {
          const loc = name as LocationName;
          const s = stats[loc];
          const onPath = highlight.includes(loc);
          return (
            <g key={name}>
              <circle cx={p.x} cy={p.y} r={onPath ? 2.4 : 1.8}
                fill={levelColor(s.level)}
                stroke={onPath ? "hsl(var(--neon-cyan))" : "transparent"}
                strokeWidth={0.6}>
                {onPath && <animate attributeName="r" values="2.4;3.2;2.4" dur="1.6s" repeatCount="indefinite" />}
              </circle>
              <text x={p.x} y={p.y - 3} fontSize="2.2" textAnchor="middle"
                fill="hsl(var(--foreground))" opacity={0.9}>{name}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}