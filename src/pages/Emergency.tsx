import { useState } from "react";
import { useTraffic } from "@/context/TrafficContext";
import { LOCATIONS, LocationName } from "@/data/locations";
import { bestPath } from "@/lib/traffic";
import { AlertTriangle, Ambulance, Lock, LogOut, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";

export default function Emergency() {
  const {
    scores,
    emergencyRoute,
    setEmergencyRoute,
    isAmbulanceDriver,
    ambulanceDriverName,
    loginAmbulanceDriver,
    logoutAmbulanceDriver,
  } = useTraffic();
  const [src, setSrc] = useState<LocationName>("Hebbal");
  const [dst, setDst] = useState<LocationName>("Electronic City");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const activate = () => {
    if (!isAmbulanceDriver) return;
    if (src === dst) return;
    const path = bestPath(src, dst, scores);
    setEmergencyRoute(path);
    toast.success("Priority corridor activated");
  };

  const submitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginAmbulanceDriver(username, password)) {
      toast.success(`Welcome, ${username.trim()}`);
      setPassword("");
    } else {
      toast.error("Invalid credentials — ambulance drivers only");
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in-up">
      <div>
        <div className="text-xs tracking-[0.4em] text-neon-red/80">◢ EMERGENCY OPS</div>
        <h1 className="text-3xl font-black flex items-center gap-2">
          <Ambulance className="h-7 w-7 text-neon-red" /> Priority Corridor
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Forces signals GREEN along the path of an ambulance / VIP convoy. Only signed-in
          ambulance drivers may set destinations.
        </p>
      </div>

      {!isAmbulanceDriver ? (
        <div className="panel p-5 max-w-md space-y-4 border-neon-red/30">
          <div className="text-xs tracking-[0.3em] text-neon-red/80">◢ AMBULANCE DRIVER LOGIN</div>
          <p className="text-sm text-muted-foreground">
            Enter any driver name and the ambulance password to activate or clear corridors.
          </p>
          <form onSubmit={submitLogin} className="space-y-3">
            <LoginField label="Driver name" value={username} onChange={setUsername} />
            <LoginField
              label="Password"
              value={password}
              onChange={setPassword}
              type="password"
            />
            <button
              type="submit"
              className="w-full h-11 rounded-md bg-neon-red text-white font-bold tracking-widest text-xs uppercase hover:brightness-110 flex items-center justify-center gap-2"
            >
              <Lock className="h-4 w-4" /> Sign in
            </button>
          </form>
        </div>
      ) : (
        <div className="panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-neon-red">
              Signed in as <span className="font-bold">{ambulanceDriverName}</span>
            </div>
            <button
              onClick={() => {
                logoutAmbulanceDriver();
                toast.message("Driver logged out");
              }}
              className="h-9 px-4 rounded-md bg-secondary border border-border text-xs tracking-widest uppercase hover:bg-secondary/70 flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
          <div className="grid md:grid-cols-[1fr_1fr_auto_auto] gap-3 items-end">
            <Select label="From" value={src} onChange={setSrc} />
            <Select label="To" value={dst} onChange={setDst} />
            <button
              onClick={activate}
              className="h-11 px-5 rounded-md bg-neon-red text-white font-bold tracking-widest text-xs uppercase hover:brightness-110 flex items-center gap-2"
            >
              <AlertTriangle className="h-4 w-4" /> Activate
            </button>
            <button
              onClick={() => {
                setEmergencyRoute([]);
                toast.message("Corridor cleared");
              }}
              className="h-11 px-4 rounded-md bg-secondary border border-border text-xs tracking-widest uppercase hover:bg-secondary/70 flex items-center gap-2"
            >
              <X className="h-4 w-4" /> Clear
            </button>
          </div>
        </div>
      )}

      <CorridorStatus route={emergencyRoute} />
    </div>
  );
}

function CorridorStatus({ route }: { route: LocationName[] }) {
  if (route.length > 0) {
    return (
      <div className="panel p-5 border-neon-red/40 glow-red">
        <div className="flex items-center gap-2 text-neon-red font-bold tracking-widest mb-3">
          <ShieldCheck className="h-5 w-5" /> CORRIDOR ACTIVE
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {route.map((p, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded bg-neon-red/15 border border-neon-red/40 font-bold">
                {p}
              </span>
              {i < route.length - 1 && <span className="text-neon-red">→</span>}
            </span>
          ))}
        </div>
        <div className="text-xs text-muted-foreground mt-3">
          All {route.length} junctions on this corridor are forced GREEN until cleared by an
          ambulance driver.
        </div>
      </div>
    );
  }

  return (
    <div className="panel p-5 text-sm text-muted-foreground">No active emergency corridor.</div>
  );
}

function LoginField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <div className="text-[10px] tracking-[0.3em] text-muted-foreground mb-1.5">
        {label.toUpperCase()}
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 bg-input/60 border border-border/60 rounded-md px-3 text-sm focus:outline-none focus:border-neon-red"
        required
      />
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
}: {
  label: string;
  value: LocationName;
  onChange: (v: LocationName) => void;
}) {
  return (
    <label className="block">
      <div className="text-[10px] tracking-[0.3em] text-muted-foreground mb-1.5">{label.toUpperCase()}</div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as LocationName)}
        className="w-full h-11 bg-input/60 border border-border/60 rounded-md px-3 text-sm focus:outline-none focus:border-neon-red"
      >
        {LOCATIONS.map((l) => (
          <option key={l} value={l} className="bg-background">
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
