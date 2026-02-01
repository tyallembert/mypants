import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { PlusIcon } from "@/components/animate-ui/icons/plus";
import { UserIcon } from "@/components/animate-ui/icons/user";
import { ChartBarIcon } from "@/components/animate-ui/icons/chart-bar";
import { Home } from "lucide-react";

const tabs = [
  {
    path: "/app",
    label: "Closet",
    icon: (active: boolean) => (
      <Home className={cn("w-6 h-6", active && "stroke-[2.5]")} />
    ),
  },
  {
    path: "/app/add",
    label: "Add",
    icon: (active: boolean) => (
      <PlusIcon size={24} animateOnHover className={cn(active && "stroke-[2.5]")} />
    ),
  },
  {
    path: "/app/stats",
    label: "Stats",
    icon: (active: boolean) => (
      <ChartBarIcon size={24} animateOnHover className={cn(active && "stroke-[2.5]")} />
    ),
  },
  {
    path: "/app/profile",
    label: "Profile",
    icon: (active: boolean) => (
      <UserIcon size={24} animateOnHover className={cn(active && "stroke-[2.5]")} />
    ),
  },
];

export function TabBar() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive =
            tab.path === "/app"
              ? location.pathname === "/app"
              : location.pathname.startsWith(tab.path);

          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.icon(isActive)}
              <span className="text-xs font-medium">{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
