import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useState, useEffect } from "react";
import { UserIcon } from "@/components/animate-ui/icons/user";
import { SunIcon } from "@/components/animate-ui/icons/sun";
import { MoonIcon } from "@/components/animate-ui/icons/moon";
import { LogOutIcon } from "@/components/animate-ui/icons/log-out";
import { Info } from "lucide-react";

export function Profile() {
  const { signOut } = useAuthActions();
  const stats = useQuery(api.stats.getOverview);
  const achievements = useQuery(api.achievements.list);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark =
      document.documentElement.classList.contains("dark") ||
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleDarkMode = (checked: boolean) => {
    setDarkMode(checked);
    if (checked) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const unlockedCount =
    achievements?.filter((a: { unlocked: boolean }) => a.unlocked).length ?? 0;
  const totalAchievements = achievements?.length ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 pb-24 max-w-lg mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">Profile</h1>
          <p className="text-sm text-muted-foreground">Your wardrobe summary</p>
        </header>

        <Card className="mb-4">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <UserIcon size={28} className="text-primary" />
              </div>
              <div>
                <h2 className="font-semibold text-lg">Pants Enthusiast</h2>
                <p className="text-sm text-muted-foreground">
                  Tracking since recently
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t">
              <div className="text-center">
                <p className="text-2xl font-semibold">{stats?.totalPants ?? 0}</p>
                <p className="text-xs text-muted-foreground">Pants</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-semibold">{stats?.totalWears ?? 0}</p>
                <p className="text-xs text-muted-foreground">Wears</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-semibold">
                  {unlockedCount}/{totalAchievements}
                </p>
                <p className="text-xs text-muted-foreground">Badges</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground px-1">
            Settings
          </h3>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    {darkMode ? (
                      <MoonIcon size={20} className="text-primary" animateOnHover />
                    ) : (
                      <SunIcon size={20} className="text-primary" animateOnHover />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-xs text-muted-foreground">
                      {darkMode ? "On" : "Off"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={darkMode}
                  onCheckedChange={toggleDarkMode}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Info className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">About MyPants</p>
                  <p className="text-xs text-muted-foreground">
                    Version 1.0.0
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="pt-4">
            <Button
              variant="outline"
              className="w-full text-destructive border-destructive/30 hover:bg-destructive/10"
              onClick={handleSignOut}
            >
              <LogOutIcon size={18} className="mr-2" animateOnHover />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
