import { cn } from "@/lib/utils";
import { TrafficLevel } from "@/lib/traffic";

export function LevelChip({ level, className }: { level: TrafficLevel; className?: string }) {
  const dotMap = {
    Clear: "bg-neon-green shadow-[0_0_8px_hsl(var(--neon-green))]",
    Medium: "bg-neon-amber shadow-[0_0_8px_hsl(var(--neon-amber))]",
    Heavy: "bg-neon-red shadow-[0_0_8px_hsl(var(--neon-red))]",
  } as const;
  const textMap = {
    Clear: "text-neon-green border-neon-green/40",
    Medium: "text-neon-amber border-neon-amber/40",
    Heavy: "text-neon-red border-neon-red/40",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] tracking-widest uppercase",
        textMap[level],
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full animate-blink-soft", dotMap[level])} />
      {level}
    </span>
  );
}