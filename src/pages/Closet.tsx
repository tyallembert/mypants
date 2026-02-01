import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { ArrowRightIcon } from "@/components/animate-ui/icons/arrow-right";
import { PlusIcon } from "@/components/animate-ui/icons/plus";
import { Droplet, Search, X, SlidersHorizontal } from "lucide-react";
import { PantsIcon } from "@/components/icons/PantsIcon";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";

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
    });
    setTimeout(() => setAnimating(null), 500);
  };

  const handleWash = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimating("wash");
    await logWash({ pantsId: pants._id });
    toast.success("Wash logged!", {
      description: `${pants.name} is now fresh and clean!`,
    });
    setTimeout(() => setAnimating(null), 500);
  };

  return (
    <Card
      onClick={() => navigate(`/app/pants/${pants._id}`)}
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
          {pants.wearsSinceLastWash} wear{pants.wearsSinceLastWash !== 1 ? "s" : ""} since wash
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
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);

  // Extract unique colors and brands from pants
  const { uniqueColors, uniqueBrands } = useMemo(() => {
    if (!pants) return { uniqueColors: [], uniqueBrands: [] };
    const colors = [...new Set(pants.map((p) => p.color))].sort();
    const brands = [...new Set(pants.map((p) => p.brand))].sort();
    return { uniqueColors: colors, uniqueBrands: brands };
  }, [pants]);

  // Filter pants based on search and filters
  const filteredPants = useMemo(() => {
    if (!pants) return [];

    return pants.filter((p) => {
      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === "" ||
        p.name.toLowerCase().includes(searchLower) ||
        p.color.toLowerCase().includes(searchLower) ||
        p.brand.toLowerCase().includes(searchLower);

      // Color filter
      const matchesColor =
        selectedColors.length === 0 || selectedColors.includes(p.color);

      // Brand filter
      const matchesBrand =
        selectedBrands.length === 0 || selectedBrands.includes(p.brand);

      return matchesSearch && matchesColor && matchesBrand;
    });
  }, [pants, searchQuery, selectedColors, selectedBrands]);

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedColors([]);
    setSelectedBrands([]);
  };

  const hasActiveFilters =
    searchQuery !== "" || selectedColors.length > 0 || selectedBrands.length > 0;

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
        <header className="mb-4">
          <h1 className="text-2xl font-semibold">My Closet</h1>
          <p className="text-sm text-muted-foreground">
            {pants.length} pair{pants.length !== 1 ? "s" : ""} in rotation
          </p>
        </header>

        {pants.length > 0 && (
          <div className="space-y-3 mb-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, color, or brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-9"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter Toggle */}
            <div className="flex items-center gap-2">
              <Button
                variant={showFilters ? "secondary" : "outline"}
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {hasActiveFilters && (
                  <Badge variant="default" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                    {selectedColors.length + selectedBrands.length + (searchQuery ? 1 : 0)}
                  </Badge>
                )}
              </Button>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Clear all
                </Button>
              )}
            </div>

            {/* Filter Panel */}
            <div
              className={cn(
                "overflow-hidden transition-all duration-300 ease-in-out",
                showFilters ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              )}
            >
              <Card className="p-4 space-y-4">
                {/* Color Filters */}
                {uniqueColors.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium mb-2">Colors</h3>
                    <div className="flex flex-wrap gap-2">
                      {uniqueColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => toggleColor(color)}
                          className={cn(
                            "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all",
                            selectedColors.includes(color)
                              ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                              : "bg-muted hover:bg-muted/80"
                          )}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/10"
                            style={{ backgroundColor: getPantsColor(color) }}
                          />
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Brand Filters */}
                {uniqueBrands.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium mb-2">Brands</h3>
                    <div className="flex flex-wrap gap-2">
                      {uniqueBrands.map((brand) => (
                        <button
                          key={brand}
                          onClick={() => toggleBrand(brand)}
                          className={cn(
                            "px-2.5 py-1 rounded-full text-xs font-medium transition-all",
                            selectedBrands.includes(brand)
                              ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                              : "bg-muted hover:bg-muted/80"
                          )}
                        >
                          {brand}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* Results count */}
            {hasActiveFilters && (
              <p className="text-sm text-muted-foreground">
                Showing {filteredPants.length} of {pants.length} pair
                {pants.length !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        )}

        {pants.length === 0 && (
          <Card className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <PantsIcon size={32} className="text-primary" />
            </div>
            <h2 className="text-lg font-semibold mb-2">Your closet is empty</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Add your first pair of pants to start tracking
            </p>
            <Button onClick={() => navigate("/app/add")}>
              <PlusIcon size={18} className="mr-2" />
              Add Your First Pair
            </Button>
          </Card>
        )}

        {pants.length > 0 && filteredPants.length === 0 && (
          <Card className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold mb-2">No pants found</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Try adjusting your search or filters
            </p>
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          </Card>
        )}

        {filteredPants.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            {filteredPants.map((p: (typeof filteredPants)[number]) => (
              <PantsCard key={p._id} pants={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
