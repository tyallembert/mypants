import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRightIcon } from "@/components/animate-ui/icons/arrow-right";
import { TrashIcon } from "@/components/animate-ui/icons/trash";
import { ArrowLeft, Droplet } from "lucide-react";
import { PantsIcon } from "@/components/icons/PantsIcon";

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
  if (COLOR_MAP[color]) {
    return COLOR_MAP[color];
  }
  if (color.startsWith("#")) {
    return color;
  }
  return "#6b7280";
}

function EventTimeline({
  events,
}: {
  events: Array<{
    _id: Id<"events">;
    type: "wear" | "wash";
    timestamp: number;
  }>;
}) {
  if (events.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        <p>No events yet</p>
        <p className="text-sm">Start wearing these pants!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {events.slice(0, 20).map((event) => (
        <div key={event._id} className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${
              event.type === "wear"
                ? "bg-primary/10 text-primary"
                : "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            }`}
          >
            {event.type === "wear" ? (
              <ArrowRightIcon size={16} />
            ) : (
              <Droplet className="w-4 h-4" />
            )}
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm capitalize">{event.type}</p>
            <p className="text-xs text-muted-foreground">
              {new Date(event.timestamp).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PantsDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [animating, setAnimating] = useState<"wear" | "wash" | null>(null);

  const pants = useQuery(
    api.pants.get,
    id ? { pantsId: id as Id<"pants"> } : "skip"
  );
  const logWear = useMutation(api.events.logWear);
  const logWash = useMutation(api.events.logWash);
  const removePants = useMutation(api.pants.remove);

  if (pants === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-4 pb-24 max-w-lg mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="aspect-square rounded-xl bg-muted" />
            <div className="h-8 bg-muted rounded w-3/4" />
            <div className="h-6 bg-muted rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (pants === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Pants not found</h2>
          <Button onClick={() => navigate("/")}>Go to Closet</Button>
        </div>
      </div>
    );
  }

  const handleWear = async () => {
    setAnimating("wear");
    await logWear({ pantsId: pants._id });
    toast.success("Wear logged!", {
      description: `Looking good in your ${pants.name}!`,
      icon: "👖",
    });
    setTimeout(() => setAnimating(null), 600);
  };

  const handleWash = async () => {
    setAnimating("wash");
    await logWash({ pantsId: pants._id });
    toast.success("Wash logged!", {
      description: `${pants.name} is now fresh and clean!`,
      icon: "✨",
    });
    setTimeout(() => setAnimating(null), 600);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await removePants({ pantsId: pants._id });
      navigate("/");
    } catch (error) {
      console.error("Failed to delete pants:", error);
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 pb-24 max-w-lg mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground mb-4 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <Card className="overflow-hidden mb-6">
          <div className="aspect-square">
            {pants.photoUrl ? (
              <img
                src={pants.photoUrl}
                alt={pants.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted/50">
                <PantsIcon size={160} pantsColor={getPantsColor(pants.color)} />
              </div>
            )}
          </div>
        </Card>

        <div className="mb-6">
          <h1 className="text-2xl font-semibold">{pants.name}</h1>
          <p className="text-muted-foreground">
            {pants.brand} · {pants.color}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-semibold">{pants.wearCount}</p>
              <p className="text-xs text-muted-foreground">Total Wears</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-semibold">{pants.washCount}</p>
              <p className="text-xs text-muted-foreground">Washes</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-semibold">{pants.wearsSinceLastWash}</p>
              <p className="text-xs text-muted-foreground">Since Wash</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-3 mb-6">
          <Button
            size="lg"
            className={`flex-1 transition-all ${
              animating === "wear" ? "scale-95 ring-2 ring-primary ring-offset-2" : ""
            }`}
            onClick={handleWear}
          >
            <ArrowRightIcon size={20} className="mr-2" animateOnHover />
            Wear Today
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className={`flex-1 transition-all ${
              animating === "wash" ? "scale-95 ring-2 ring-blue-500 ring-offset-2" : ""
            }`}
            onClick={handleWash}
          >
            <Droplet className="w-5 h-5 mr-2" />
            Washed
          </Button>
        </div>

        <div>
          <h2 className="font-semibold mb-3">History</h2>
          <Card>
            <CardContent className="p-4">
              <EventTimeline events={pants.events} />
            </CardContent>
          </Card>
        </div>

        <div className="mt-6">
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <TrashIcon size={20} className="mr-2" animateOnHover />
                Delete Pants
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete {pants.name}?</DialogTitle>
                <DialogDescription>
                  This will permanently delete these pants and all their history.
                  This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  variant="outline"
                  onClick={() => setDeleteDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
