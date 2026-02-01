import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PantsIcon } from "@/components/icons/PantsIcon";
import { ClipboardList, Sparkles, BarChart3 } from "lucide-react";

const features = [
  {
    icon: ClipboardList,
    title: "Track Wears",
    description: "Log every time you wear a pair with a single tap",
  },
  {
    icon: Sparkles,
    title: "Know When to Wash",
    description: "See wears since last wash at a glance",
  },
  {
    icon: BarChart3,
    title: "See Your Stats",
    description: "Discover your wearing patterns and favorites",
  },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4 max-w-4xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <PantsIcon size={32} />
          <span className="text-xl font-bold">MyPants</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link to="/login">Login</Link>
          </Button>
          <Button asChild className="hidden sm:inline-flex">
            <Link to="/signup">Sign Up</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <motion.div
          className="mb-8"
          animate={{
            y: [0, -8, 0],
            rotate: [-2, 2, -2],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          whileHover={{
            scale: 1.1,
            transition: { duration: 0.2 },
          }}
        >
          <PantsIcon size={160} pantsColor="#3B82F6" />
        </motion.div>

        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            Stop the sniff test.
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            Track your pants. Know when they need a wash.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button size="lg" asChild>
            <Link to="/signup">Get Started</Link>
          </Button>
        </motion.div>

        {/* Features */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 max-w-3xl w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="hover:shadow-lg transition-shadow"
            >
              <CardContent className="pt-6 text-center">
                <feature.icon className="w-10 h-10 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-muted-foreground">
        Made with care for your pants
      </footer>
    </div>
  );
}
