import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PantsIcon } from "@/components/icons/PantsIcon";
import { cn } from "@/lib/utils";

export function PublicHeader() {
  const location = useLocation();
  const isLogin = location.pathname === "/login";
  const isSignup = location.pathname === "/signup";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between px-4 py-3 max-w-4xl mx-auto w-full">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <PantsIcon size={28} />
          <span className="text-lg font-bold">MyPants</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant={isLogin ? "default" : "ghost"}
            size="sm"
            asChild
            className={cn(isLogin && "pointer-events-none")}
          >
            <Link to="/login">Login</Link>
          </Button>
          <Button
            variant={isSignup ? "default" : "outline"}
            size="sm"
            asChild
            className={cn(isSignup && "pointer-events-none")}
          >
            <Link to="/signup">Sign Up</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
