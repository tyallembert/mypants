import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { ACHIEVEMENTS } from "../../convex/achievements";
import {
  Calendar,
  Flame,
  CheckCircle,
  Trophy,
  Sparkles,
  Crown,
  RefreshCw,
  Scale,
  Droplets,
  Heart,
  Shirt,
} from "lucide-react";
import { PantsIcon } from "@/components/icons/PantsIcon";

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            {icon}
          </div>
          <div>
            <p className="text-2xl font-semibold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DiversityGauge({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-28 h-28 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          strokeWidth="8"
          className="stroke-muted"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-primary transition-all duration-1000"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">{score}</span>
        <span className="text-xs text-muted-foreground">Diversity</span>
      </div>
    </div>
  );
}

function WearChart({ data }: { data: { date: string; count: number }[] }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="flex items-end gap-1 h-16">
      {data.slice(-14).map((day, i) => (
        <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
          <div
            className={`w-full rounded-t transition-all ${
              day.count > 0 ? "bg-primary" : "bg-muted"
            }`}
            style={{
              height: `${Math.max((day.count / maxCount) * 100, 8)}%`,
            }}
          />
          {i % 2 === 0 && (
            <span className="text-[9px] text-muted-foreground">
              {new Date(day.date).getDate()}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function AchievementIcon({ icon, className }: { icon: string; className?: string }) {
  const iconClass = className || "w-5 h-5";
  switch (icon) {
    case "pants":
      return <PantsIcon className={iconClass} />;
    case "shirt":
      return <Shirt className={iconClass} />;
    case "trophy":
      return <Trophy className={iconClass} />;
    case "sparkles":
      return <Sparkles className={iconClass} />;
    case "flame":
      return <Flame className={iconClass} />;
    case "crown":
      return <Crown className={iconClass} />;
    case "refresh-cw":
      return <RefreshCw className={iconClass} />;
    case "scale":
      return <Scale className={iconClass} />;
    case "droplets":
      return <Droplets className={iconClass} />;
    case "heart":
      return <Heart className={iconClass} />;
    default:
      return <CheckCircle className={iconClass} />;
  }
}

function AchievementBadge({
  achievement,
  unlocked,
}: {
  achievement: (typeof ACHIEVEMENTS)[keyof typeof ACHIEVEMENTS];
  unlocked: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center gap-2 p-2 rounded-lg ${
        unlocked ? "" : "opacity-40 grayscale"
      }`}
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center ${
          unlocked ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
        }`}
      >
        <AchievementIcon icon={achievement.icon} />
      </div>
      <p className="text-[10px] font-medium text-center truncate max-w-[60px]">
        {achievement.name}
      </p>
    </div>
  );
}

export function Stats() {
  const overview = useQuery(api.stats.getOverview);
  const wearFrequency = useQuery(api.stats.getWearFrequency);
  const diversity = useQuery(api.stats.getDiversityScore);
  const achievements = useQuery(api.achievements.list);
  const highlights = useQuery(api.stats.getHighlights);

  const isLoading = !overview || !wearFrequency || !diversity || !achievements;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-4 pb-24 max-w-lg mx-auto">
          <header className="mb-6">
            <h1 className="text-2xl font-semibold">Stats</h1>
            <p className="text-sm text-muted-foreground">Loading your data...</p>
          </header>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="h-20 animate-pulse" />
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const unlockedCount = achievements.filter(
    (a: { unlocked: boolean }) => a.unlocked
  ).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 pb-24 max-w-lg mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">Stats</h1>
          <p className="text-sm text-muted-foreground">
            Your wardrobe at a glance
          </p>
        </header>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCard
            label="Total Pants"
            value={overview.totalPants}
            icon={<PantsIcon size={20} />}
          />
          <StatCard
            label="This Week"
            value={overview.wearsThisWeek}
            icon={<Calendar className="w-5 h-5" />}
          />
          <StatCard
            label="Current Streak"
            value={`${overview.currentStreak}d`}
            icon={<Flame className="w-5 h-5" />}
          />
          <StatCard
            label="Total Wears"
            value={overview.totalWears}
            icon={<CheckCircle className="w-5 h-5" />}
          />
        </div>

        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="font-semibold mb-4 text-center">Wardrobe Diversity</h2>
            <DiversityGauge score={diversity.score} />
            <p className="text-sm text-muted-foreground text-center mt-4">
              {diversity.score >= 80
                ? "Excellent rotation!"
                : diversity.score >= 50
                  ? "Good balance, try mixing it up"
                  : "You have favorites - try wearing others!"}
            </p>
          </CardContent>
        </Card>

        {wearFrequency.length > 0 && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <h2 className="font-semibold mb-4">Last 14 Days</h2>
              <WearChart data={wearFrequency} />
            </CardContent>
          </Card>
        )}

        {highlights && (highlights.mostWorn || highlights.leastWorn) && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <h2 className="font-semibold mb-3">Highlights</h2>
              <div className="space-y-3">
                {highlights.mostWorn && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 overflow-hidden flex items-center justify-center">
                      {highlights.mostWorn.photoUrl ? (
                        <img
                          src={highlights.mostWorn.photoUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <PantsIcon size={20} className="text-primary" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">
                        {highlights.mostWorn.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Most worn · {highlights.mostWorn.totalWears} wears
                      </p>
                    </div>
                  </div>
                )}
                {highlights.leastWorn && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 overflow-hidden flex items-center justify-center">
                      {highlights.leastWorn.photoUrl ? (
                        <img
                          src={highlights.leastWorn.photoUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <PantsIcon size={20} className="text-amber-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">
                        {highlights.leastWorn.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Needs love · {highlights.leastWorn.totalWears} wears
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Achievements</h2>
            <span className="text-sm text-muted-foreground">
              {unlockedCount}/{achievements.length}
            </span>
          </div>
          <Card>
            <CardContent className="p-3">
              <div className="grid grid-cols-5 gap-1">
                {achievements.map(
                  (achievement: (typeof achievements)[number]) => (
                    <AchievementBadge
                      key={achievement.id}
                      achievement={achievement}
                      unlocked={achievement.unlocked}
                    />
                  )
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
