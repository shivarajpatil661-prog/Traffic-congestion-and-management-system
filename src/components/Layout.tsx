import { ReactNode, useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { useTraffic } from "@/context/TrafficContext";
import { Ambulance, Bell, Shield, ShieldOff } from "lucide-react";

export default function Layout({ children }: { children: ReactNode }) {
  const { isAdmin, isAmbulanceDriver, ambulanceDriverName, emergencyRoute } = useTraffic();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-border/60 bg-card/40 backdrop-blur flex items-center px-4 gap-4 sticky top-0 z-20">
            <SidebarTrigger className="text-neon-cyan" />
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-neon-green animate-blink-soft" />
              <span className="text-xs tracking-[0.25em] text-muted-foreground">
                SYSTEM ONLINE
              </span>
            </div>

            {emergencyRoute.length > 0 && (
              <div className="ml-2 px-3 py-1 rounded-md bg-destructive/15 border border-destructive/40 text-neon-red text-xs tracking-widest animate-pulse">
                ⚠ EMERGENCY MODE ACTIVE
              </div>
            )}

            <div className="flex-1 overflow-hidden hidden md:block">
              <div className="flex gap-12 whitespace-nowrap animate-ticker text-xs text-muted-foreground/80">
                {Array.from({ length: 2 }).map((_, k) => (
                  <div key={k} className="flex gap-12">
                    <span>◆ AI prediction model: ACTIVE</span>
                    <span>◆ 10 junctions monitored</span>
                    <span>◆ Adaptive signals: ENABLED</span>
                    <span>◆ Camera feeds: 10/10 ONLINE</span>
                    <span>◆ Dataset: 10,000 records</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <div className="text-xs font-mono text-neon-cyan">
                {now.toLocaleTimeString("en-IN", { hour12: false })}
              </div>
              {isAdmin ? (
                <div className="flex items-center gap-1 text-neon-green text-xs">
                  <Shield className="h-3 w-3" /> ADMIN
                </div>
              ) : (
                <div className="flex items-center gap-1 text-muted-foreground text-xs">
                  <ShieldOff className="h-3 w-3" /> GUEST
                </div>
              )}
            </div>
          </header>
          <main className="flex-1 grid-bg">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}