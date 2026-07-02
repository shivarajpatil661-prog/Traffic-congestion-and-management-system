import { useState } from "react";
import { useTraffic } from "@/context/TrafficContext";
import { Lock, LogOut, Shield } from "lucide-react";
import { toast } from "sonner";

export default function Admin() {
  const { isAdmin, loginAdmin, logoutAdmin } = useTraffic();
  const [u, setU] = useState("");
  const [p, setP] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginAdmin(u, p)) {
      toast.success("Welcome, Administrator");
    } else {
      toast.error("Invalid credentials");
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-6">
      <div className="panel p-8 w-full max-w-md space-y-5 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative">
          <div className="text-xs tracking-[0.4em] text-neon-cyan/80 mb-1">◢ SECURE TERMINAL</div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Shield className="h-6 w-6 text-neon-cyan" />
            {isAdmin ? "Admin Console" : "Admin Login"}
          </h1>
        </div>

        {isAdmin ? (
          <div className="space-y-4 relative">
            <div className="p-4 rounded bg-neon-green/10 border border-neon-green/40 text-neon-green text-sm">
              ✓ You are signed in as administrator. Reports & signal overrides are unlocked.
            </div>
            <button
              onClick={() => {
                logoutAdmin();
                toast.message("Logged out");
              }}
              className="w-full h-11 rounded-md bg-neon-red/15 border border-neon-red/40 text-neon-red text-xs tracking-widest uppercase flex items-center justify-center gap-2"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 relative">
            <Field label="Username" value={u} onChange={setU} />
            <Field label="Password" value={p} onChange={setP} type="password" />
            <button
              type="submit"
              className="w-full h-11 rounded-md bg-primary text-primary-foreground font-bold tracking-widest text-xs uppercase glow-cyan hover:brightness-110 flex items-center justify-center gap-2"
            >
              <Lock className="h-4 w-4" /> Authenticate
            </button>
            <p className="text-[10px] text-muted-foreground tracking-widest text-center">
              Hint: admin / admin@123
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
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
      <div className="text-[10px] tracking-[0.3em] text-muted-foreground mb-1.5">{label.toUpperCase()}</div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 bg-input/60 border border-border/60 rounded-md px-3 text-sm focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
      />
    </label>
  );
}