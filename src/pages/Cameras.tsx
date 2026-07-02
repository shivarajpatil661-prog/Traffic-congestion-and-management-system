import { useTraffic } from "@/context/TrafficContext";
import { LOCATIONS } from "@/data/locations";
import { LevelChip } from "@/components/StatChip";
import { Bike, Bus, Camera, Car, Truck } from "lucide-react";

export default function Cameras() {
  const { stats, tick } = useTraffic();
  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in-up">
      <div>
        <div className="text-xs tracking-[0.4em] text-neon-cyan/80">◢ AI VISION</div>
        <h1 className="text-3xl font-black">Camera Detection · 10 / 10 Online</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Simulated CV feeds count cars, bikes, buses, trucks and feed the signal system.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {LOCATIONS.map((loc, idx) => {
          const s = stats[loc];
          return (
            <div key={loc} className="panel panel-hover p-3 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 text-neon-red animate-blink-soft">
                  <span className="h-1.5 w-1.5 rounded-full bg-neon-red" /> REC
                </span>
                <span className="text-muted-foreground tracking-widest">CAM-{(idx + 1).toString().padStart(2, "0")}</span>
              </div>
              <FeedBox loc={loc} tick={tick} />
              <div className="flex items-center justify-between">
                <div className="font-bold tracking-wider text-sm">{loc}</div>
                <LevelChip level={s.level} />
              </div>
              <div className="grid grid-cols-4 gap-1 text-[10px]">
                <Tag icon={<Car className="h-3 w-3" />} v={s.cars} color="text-neon-cyan" />
                <Tag icon={<Bike className="h-3 w-3" />} v={s.bikes} color="text-neon-green" />
                <Tag icon={<Bus className="h-3 w-3" />} v={s.buses} color="text-neon-amber" />
                <Tag icon={<Truck className="h-3 w-3" />} v={s.trucks} color="text-neon-pink" />
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground border-t border-border/30 pt-2">
                <span>Detected: <span className="text-foreground font-bold">{s.vehicle_count}</span></span>
                <span>Score: <span className="text-foreground font-bold">{s.congestion_score}</span></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FeedBox({ loc, tick }: { loc: string; tick: number }) {
  const seed = loc.length + tick;
  const boxes = Array.from({ length: 4 }).map((_, i) => {
    const r = (n: number) => (Math.sin(seed * 13 + n * 7) + 1) / 2;
    return {
      x: 5 + r(i) * 80, y: 10 + r(i + 5) * 60,
      w: 12 + r(i + 9) * 10, h: 8 + r(i + 11) * 6,
      label: ["Car", "Bike", "Bus", "Truck"][i],
      color: ["hsl(var(--neon-cyan))", "hsl(var(--neon-green))", "hsl(var(--neon-amber))", "hsl(var(--neon-pink))"][i],
    };
  });
  return (
    <div className="relative aspect-video bg-background rounded border border-border/40 overflow-hidden scanline">
      <div className="absolute inset-0 opacity-60"
        style={{ background: "repeating-linear-gradient(180deg, transparent 0 3px, hsl(var(--primary)/0.08) 3px 4px), linear-gradient(135deg, #0a0e14 0%, #0f1620 100%)" }} />
      <div className="absolute left-1/2 top-0 bottom-0 w-1/2 -translate-x-1/2"
           style={{ background: "linear-gradient(180deg, #1a1f2e, #0f1420)" }}>
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-neon-amber/40" />
      </div>
      <svg viewBox="0 0 100 75" className="absolute inset-0 w-full h-full">
        {boxes.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke={b.color} strokeWidth="0.4" />
            <text x={b.x} y={b.y - 1} fontSize="2.4" fill={b.color}>{b.label}</text>
          </g>
        ))}
      </svg>
      <div className="absolute bottom-1 left-1 text-[8px] text-neon-green tracking-widest flex items-center gap-1">
        <Camera className="h-2.5 w-2.5" /> AI VISION · LIVE
      </div>
    </div>
  );
}

function Tag({ icon, v, color }: { icon: React.ReactNode; v: number; color: string }) {
  return (
    <div className={`flex items-center gap-1 px-1.5 py-1 rounded bg-secondary/50 ${color}`}>
      {icon}<span className="text-foreground font-bold">{v}</span>
    </div>
  );
}