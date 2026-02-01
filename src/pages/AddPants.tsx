import { useState, useRef, useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { PlusIcon } from "@/components/animate-ui/icons/plus";
import { Camera, Image, Loader2, Check, Plus, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

const BRAND_OPTIONS = [
  "Levi's",
  "Wrangler",
  "Lee",
  "Diesel",
  "True Religion",
  "7 For All Mankind",
  "AG Jeans",
  "Citizens of Humanity",
  "Hudson",
  "Joe's Jeans",
  "Paige",
  "Frame",
  "Mother",
  "Rag & Bone",
  "J Brand",
  "DL1961",
  "Madewell",
  "Gap",
  "Old Navy",
  "American Eagle",
  "Hollister",
  "Abercrombie & Fitch",
  "Express",
  "Banana Republic",
  "J.Crew",
  "Uniqlo",
  "H&M",
  "Zara",
  "Calvin Klein",
  "Tommy Hilfiger",
  "Guess",
  "Lucky Brand",
  "Silver Jeans",
  "Rock Revival",
  "Miss Me",
  "BKE",
  "Carhartt",
  "Dickies",
  "Dockers",
  "Bonobos",
  "Everlane",
  "Nudie Jeans",
  "Acne Studios",
  "A.P.C.",
];

const COLOR_OPTIONS = [
  { name: "Black", hex: "#1a1a1a", description: "Classic black denim" },
  { name: "Indigo", hex: "#3b5998", description: "Traditional blue jeans" },
  { name: "Light Blue", hex: "#87CEEB", description: "Light wash denim" },
  { name: "Navy", hex: "#1e3a5f", description: "Dark navy blue" },
  { name: "Gray", hex: "#6b7280", description: "Neutral gray" },
  { name: "Khaki", hex: "#c3b091", description: "Tan khaki chinos" },
  { name: "Olive", hex: "#556b2f", description: "Earthy olive green" },
  { name: "Brown", hex: "#6b4423", description: "Rich brown" },
  { name: "White", hex: "#f5f5f5", description: "Crisp white" },
  { name: "Burgundy", hex: "#722f37", description: "Deep wine red" },
] as const;

type Step = "capture" | "details";

export function AddPants() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("capture");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [name, setName] = useState("");
  const [color, setColor] = useState("");
  const [brand, setBrand] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const [customHex, setCustomHex] = useState("#6366f1");
  const [brandOpen, setBrandOpen] = useState(false);

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const addPants = useMutation(api.pants.add);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        setPhotoFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotoPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
        setStep("details");
      }
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsUploading(true);

    try {
      let photoId: Id<"_storage"> | undefined;

      if (photoFile) {
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": photoFile.type },
          body: photoFile,
        });
        const { storageId } = await result.json();
        photoId = storageId;
      }

      await addPants({
        name: name.trim(),
        color: color.trim() || "Unknown",
        brand: brand.trim() || "Unknown",
        photoId,
      });

      navigate("/app");
    } catch (error) {
      console.error("Failed to add pants:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSkipPhoto = () => {
    setStep("details");
  };

  const handleRetakePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setStep("capture");
  };

  if (step === "capture") {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-4 pb-24 max-w-lg mx-auto">
          <header className="mb-6">
            <h1 className="text-2xl font-semibold">Add New Pants</h1>
            <p className="text-sm text-muted-foreground">
              Take a photo or upload from gallery
            </p>
          </header>

          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Camera className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Capture Your Pants</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Lay them flat for the best photo
                </p>

                <div className="flex flex-col gap-3">
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => cameraInputRef.current?.click()}
                  >
                    <Camera className="w-5 h-5 mr-2" />
                    Take Photo
                  </Button>

                  <Button
                    size="lg"
                    variant="secondary"
                    className="w-full"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Image className="w-5 h-5 mr-2" />
                    Upload from Gallery
                  </Button>

                  <Button
                    variant="ghost"
                    className="w-full text-muted-foreground"
                    onClick={handleSkipPhoto}
                  >
                    Skip photo for now
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 pb-24 max-w-lg mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">Add Details</h1>
          <p className="text-sm text-muted-foreground">
            Tell us about your pants
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          {photoPreview && (
            <Card className="overflow-hidden">
              <div className="aspect-[4/3] relative">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleRetakePhoto}
                  className="absolute bottom-3 right-3"
                >
                  Retake
                </Button>
              </div>
            </Card>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Name <span className="text-destructive">*</span>
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Blue Levi's 501"
                required
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">Color</label>
              <TooltipProvider delayDuration={200}>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_OPTIONS.map((option) => (
                    <Tooltip key={option.name}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => setColor(option.name)}
                          className={cn(
                            "w-9 h-9 rounded-full border-2 transition-all flex items-center justify-center",
                            "hover:scale-110 hover:shadow-md",
                            color === option.name
                              ? "border-primary ring-2 ring-primary ring-offset-2"
                              : "border-transparent hover:border-muted-foreground/30"
                          )}
                          style={{ backgroundColor: option.hex }}
                        >
                          {color === option.name && (
                            <Check
                              className={cn(
                                "w-5 h-5",
                                ["White", "Khaki", "Light Blue"].includes(option.name)
                                  ? "text-gray-700"
                                  : "text-white"
                              )}
                            />
                          )}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="text-center">
                        <p className="font-medium">{option.name}</p>
                        <p className="text-xs text-muted-foreground">{option.description}</p>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => colorInputRef.current?.click()}
                        className={cn(
                          "w-9 h-9 rounded-full border-2 border-dashed transition-all flex items-center justify-center",
                          "hover:scale-110 hover:shadow-md hover:border-solid",
                          color === "Custom"
                            ? "border-primary ring-2 ring-primary ring-offset-2 border-solid"
                            : "border-muted-foreground/40 hover:border-muted-foreground"
                        )}
                        style={color === "Custom" ? { backgroundColor: customHex } : undefined}
                      >
                        {color === "Custom" ? (
                          <Check className="w-5 h-5 text-white drop-shadow-md" />
                        ) : (
                          <Plus className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-center">
                      <p className="font-medium">Custom Color</p>
                      <p className="text-xs text-muted-foreground">Pick any color you want</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>
              <input
                ref={colorInputRef}
                type="color"
                value={customHex}
                onChange={(e) => {
                  setCustomHex(e.target.value);
                  setColor("Custom");
                }}
                className="sr-only"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Brand</label>
              <Popover open={brandOpen} onOpenChange={setBrandOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={brandOpen}
                    className="w-full justify-between font-normal"
                  >
                    {brand || "Select or type a brand..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Search brands..."
                      value={brand}
                      onValueChange={setBrand}
                    />
                    <CommandList>
                      <CommandEmpty>
                        <span className="text-muted-foreground">
                          No brand found. Using "{brand}"
                        </span>
                      </CommandEmpty>
                      <CommandGroup>
                        {BRAND_OPTIONS.filter((b) =>
                          b.toLowerCase().includes(brand.toLowerCase())
                        ).map((brandOption) => (
                          <CommandItem
                            key={brandOption}
                            value={brandOption}
                            onSelect={(value) => {
                              setBrand(value);
                              setBrandOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                brand.toLowerCase() === brandOption.toLowerCase()
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {brandOption}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={!name.trim() || isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Adding to Closet...
              </>
            ) : (
              <>
                <PlusIcon size={20} className="mr-2" />
                Add to Closet
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
