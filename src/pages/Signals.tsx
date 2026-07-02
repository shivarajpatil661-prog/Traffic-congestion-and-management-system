import { useTraffic } from "@/context/TrafficContext";
import { LOCATIONS } from "@/data/locations";
import { ROAD_DIRECTIONS, signalDurationFor } from "@/lib/traffic";

export default function Signals() {
  const { stats, isAdmin, forceSignal, forced } = useTraffic();

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in-up">
      <div>
        <div className="text-xs tracking-[0.4em] text-neon-cyan/80">◢ ADAPTIVE CONTROL</div>
        <h1 className="text-3xl font-black">Smart Signal System</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Cycles dynamically per approach: Heavy → 60s · Medium → 40s · Clear → 20s
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {LOCATIONS.map((loc) => {
          const s = stats[loc];
          const dur = signalDurationFor(s.level);
          const progress = Math.max(0, Math.min(100, ((dur - s.signal_remaining) / dur) * 100));
          return (
            <div key={loc} className="panel panel-hover p-4 space-y-3">
              <div className="text-sm font-bold tracking-wider">{loc}</div>
              <div className="space-y-2 bg-background/60 rounded-lg p-3 border border-border/30">
                {ROAD_DIRECTIONS.map((road) => {
                  const dir = s.direction_signals[road];
                  return (
                    <div key={road} className="flex items-center justify-between gap-2">
                      <span className="text-[10px] tracking-widest text-muted-foreground w-12">
                        {road}
                      </span>
                      <div className="flex-1 flex justify-around items-center">
                        <Light color="red" active={dir.status === "RED"} />
                        <Light color="amber" active={dir.status === "YELLOW"} />
                        <Light color="green" active={dir.status === "GREEN"} />
                      </div>
                      <span className="text-[9px] font-mono text-neon-cyan w-8 text-right">
                        {dir.remaining}s
                      </span>
                    </div>
                  );
                })}
              </div>
              <div>
                <div className="flex justify-between text-[10px] tracking-widest text-muted-foreground">
                  <span>{s.signal_status}</span>
                  <span className="text-neon-cyan">{s.signal_remaining}s / {dur}s</span>
                </div>
                <div className="h-1 bg-secondary rounded mt-1 overflow-hidden">
                  <div className="h-full bg-neon-cyan transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                4 roads · adaptive timing · score {s.congestion_score}
              </div>
              {isAdmin && (
                <div className="flex gap-1">
                  <button
                    onClick={() => forceSignal(loc, forced[loc] === "GREEN" ? null : "GREEN")}
                    className="flex-1 text-[10px] py-1 rounded bg-neon-green/10 text-neon-green border border-neon-green/40 hover:bg-neon-green/20"
                  >
                    {forced[loc] === "GREEN" ? "✓ Forced" : "Force GREEN"}
                  </button>
                  <button
                    onClick={() => forceSignal(loc, forced[loc] === "RED" ? null : "RED")}
                    className="flex-1 text-[10px] py-1 rounded bg-neon-red/10 text-neon-red border border-neon-red/40 hover:bg-neon-red/20"
                  >
                    {forced[loc] === "RED" ? "✓ Forced" : "Force RED"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="panel p-5 grid sm:grid-cols-3 gap-4">
        <Stat label="Total junctions" value={LOCATIONS.length} />
        <Stat label="Total signals" value={LOCATIONS.length * 4} />
        <Stat label="Adaptive mode" value="ENABLED" valueClass="text-neon-green" />
      </div>
    </div>
  );
}

function Light({ color, active }: { color: "red" | "amber" | "green"; active: boolean }) {
  const m = {
    red: "hsl(var(--neon-red))",
    amber: "hsl(var(--neon-amber))",
    green: "hsl(var(--neon-green))",
  };
  return (
    <div
      className="h-8 w-8 rounded-full transition-all"
      style={{
        background: active ? m[color] : "hsl(var(--background))",
        boxShadow: active ? `0 0 16px ${m[color]}, 0 0 32px ${m[color]}` : "inset 0 0 8px rgba(0,0,0,0.5)",
        border: `1px solid ${active ? m[color] : "hsl(var(--border))"}`,
        opacity: active ? 1 : 0.25,
      }}
    />
  );
}

function Stat({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string | number;
  valueClass?: string;
}) {
  return (
    <div>
      <div className="text-[10px] tracking-widest text-muted-foreground">{label.toUpperCase()}</div>
      <div className={`text-2xl font-black ${valueClass ?? "text-neon-cyan"}`}>{value}</div>
    </div>
  );
}
