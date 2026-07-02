import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { NavLink } from "@/components/NavLink";
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  Camera,
  FileText,
  Flame,
  Lock,
  MapPinned,
  Radio,
  Route,
} from "lucide-react";

const items = [
  { title: "Route Finder", url: "/", icon: Route },
  { title: "Live Dashboard", url: "/dashboard", icon: Activity },
  { title: "Smart Signals", url: "/signals", icon: Radio },
  { title: "Cameras", url: "/cameras", icon: Camera },
  { title: "AI Prediction", url: "/prediction", icon: BrainCircuit },
  { title: "Heat Map", url: "/heatmap", icon: Flame },
  { title: "Emergency", url: "/emergency", icon: AlertTriangle },
];

const adminItems = [
  { title: "Reports", url: "/reports", icon: FileText },
  { title: "Admin Login", url: "/admin", icon: Lock },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent className="bg-sidebar">
        <div className="flex items-center gap-2 px-4 py-5 border-b border-sidebar-border">
          <div className="relative">
            <MapPinned className="h-7 w-7 text-neon-cyan" />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-neon-green animate-blink-soft" />
          </div>
          {!collapsed && (
            <div>
              <div className="font-bold tracking-widest text-neon-cyan text-sm leading-tight">
                TRAFFIC MANAGEMENT
              </div>
              <div className="text-[10px] text-muted-foreground">Traffic Management System</div>
            </div>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-neon-cyan/70 text-[10px] tracking-[0.2em]">
            CONTROL
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="hover:bg-sidebar-accent transition-colors rounded-md"
                      activeClassName="bg-sidebar-accent text-neon-cyan border-l-2 border-neon-cyan"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span className="text-xs tracking-wider">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-neon-green/70 text-[10px] tracking-[0.2em]">
            ADMIN
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="hover:bg-sidebar-accent transition-colors rounded-md"
                      activeClassName="bg-sidebar-accent text-neon-green border-l-2 border-neon-green"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span className="text-xs tracking-wider">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}