import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowRightIcon } from "@/components/animate-ui/icons/arrow-right";
import { PlusIcon } from "@/components/animate-ui/icons/plus";
import { Droplet } from "lucide-react";
import { PantsIcon } from "@/components/icons/PantsIcon";
import { toast } from "sonner";
import { useState } from "react";

const COLOR_MAP: Record<string, string> = {
  "Black": "#1a1a1a",
  "Indigo": "#3b5998",
  "Light Blue": "#87CEEB",
  "Navy": "#1e3a5f",
  "Gray": "#6b7280",
  "Khaki": "#c3b091",
  "Olive": "#556b2f",
  "Brown": "#6b4423",
  "White": "#e5e5e5",
  "Burgundy": "#722f37",
};

function getPantsColor(color: string): string {
  // Check if it's a preset color
  if (COLOR_MAP[color]) {
    return COLOR_MAP[color];
  }
  // Check if it's a hex color (custom)
  if (color.startsWith("#")) {
    return color;
  }
  // Default fallback
  return "#6b7280";
}

function WashIndicator({
  wearsSinceLastWash,
}: {
  wearsSinceLastWash: number;
}) {
  if (wearsSinceLastWash < 3) return null;

  const isUrgent = wearsSinceLastWash >= 5;

  return (
    <div
      className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
        isUrgent
          ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
          : "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
      }`}
    >
      <Droplet className={`w-3 h-3 ${isUrgent ? "animate-pulse" : ""}`} />
      <span>{wearsSinceLastWash}</span>
    </div>
  );
}

function PantsCard({
  pants,
}: {
  pants: {
    _id: Id<"pants">;
    name: string;
    color: string;
    brand: string;
    photoUrl: string | null;
    wearCount: number;
    wearsSinceLastWash: number;
  };
}) {
  const navigate = useNavigate();
  const logWear = useMutation(api.events.logWear);
  const logWash = useMutation(api.events.logWash);
  const [animating, setAnimating] = useState<"wear" | "wash" | null>(null);

  const handleWear = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimating("wear");
    await logWear({ pantsId: pants._id });
    toast.success("Wear logged!", {
      description: `Looking good in your ${pants.name}!`,
      icon: "👖",
    });
    setTimeout(() => setAnimating(null), 500);
  };

  const handleWash = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimating("wash");
    await logWash({ pantsId: pants._id });
    toast.success("Wash logged!", {
      description: `${pants.name} is now fresh and clean!`,
      icon: "✨",
    });
    setTimeout(() => setAnimating(null), 500);
  };

  return (
    <Card
      onClick={() => navigate(`/pants/${pants._id}`)}
      className={`cursor-pointer hover:shadow-md transition-all overflow-hidden ${
        animating === "wear"
          ? "scale-95 ring-2 ring-primary"
          : animating === "wash"
            ? "scale-95 ring-2 ring-blue-500"
            : ""
      }`}
    >
      <div className="aspect-square relative bg-muted">
        {pants.photoUrl ? (
          <img
            src={pants.photoUrl}
            alt={pants.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted/50">
            <PantsIcon size={100} pantsColor={getPantsColor(pants.color)} />
          </div>
        )}

        <div className="absolute top-2 right-2">
          <WashIndicator wearsSinceLastWash={pants.wearsSinceLastWash} />
        </div>

        <div className="absolute bottom-2 left-2 bg-background/80 backdrop-blur-sm px-2 py-1 rounded text-xs font-medium">
          {pants.wearCount} wear{pants.wearCount !== 1 ? "s" : ""}
        </div>
      </div>

      <CardContent className="p-3">
        <h3 className="font-semibold truncate">{pants.name}</h3>
        <p className="text-sm text-muted-foreground truncate">
          {pants.brand} · {pants.color}
        </p>

        <div className="flex gap-2 mt-3">
          <Button
            size="sm"
            variant="secondary"
            className="flex-1 text-xs"
            onClick={handleWear}
          >
            <ArrowRightIcon size={16} className="mr-1" animateOnHover />
            Wear
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 text-xs"
            onClick={handleWash}
          >
            <Droplet className="w-4 h-4 mr-1" />
            Wash
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function Closet() {
  const pants = useQuery(api.pants.list);
  const navigate = useNavigate();

  if (pants === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-4 pb-24 max-w-lg mx-auto">
          <header className="mb-6">
            <h1 className="text-2xl font-semibold">My Closet</h1>
            <p className="text-sm text-muted-foreground">Loading your pants...</p>
          </header>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="overflow-hidden">
                <div className="aspect-square bg-muted animate-pulse" />
                <CardContent className="p-3 space-y-2">
                  <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                  <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 pb-24 max-w-lg mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">My Closet</h1>
          <p className="text-sm text-muted-foreground">
            {pants.length} pair{pants.length !== 1 ? "s" : ""} in rotation
          </p>
        </header>

        {pants.length === 0 && (
          <Card className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <PantsIcon size={32} className="text-primary" />
            </div>
            <h2 className="text-lg font-semibold mb-2">Your closet is empty</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Add your first pair of pants to start tracking
            </p>
            <Button onClick={() => navigate("/add")}>
              <PlusIcon size={18} className="mr-2" />
              Add Your First Pair
            </Button>
          </Card>
        )}

        {pants.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            {pants.map((p: (typeof pants)[number]) => (
              <PantsCard key={p._id} pants={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
