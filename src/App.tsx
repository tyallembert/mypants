import {
  Authenticated,
  Unauthenticated,
  useConvexAuth,
} from "convex/react";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { TabBar } from "@/components/TabBar";
import { Toaster } from "@/components/ui/sonner";
import { Closet } from "@/pages/Closet";
import { AddPants } from "@/pages/AddPants";
import { Stats } from "@/pages/Stats";
import { Profile } from "@/pages/Profile";
import { PantsDetail } from "@/pages/PantsDetail";
import { Login } from "@/pages/Login";
import { Signup } from "@/pages/Signup";

function AuthenticatedApp() {
  return (
    <div className="min-h-screen">
      <Routes>
        <Route path="/" element={<Closet />} />
        <Route path="/add" element={<AddPants />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/pants/:id" element={<PantsDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <TabBar />
    </div>
  );
}

function UnauthenticatedApp() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted-foreground">Loading...</p>
    </div>
  );
}

export default function App() {
  const { isLoading } = useConvexAuth();

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (savedTheme === "light") {
      document.documentElement.classList.remove("dark");
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <BrowserRouter>
      <Authenticated>
        <AuthenticatedApp />
      </Authenticated>
      <Unauthenticated>
        <UnauthenticatedApp />
      </Unauthenticated>
      <Toaster position="top-center" richColors />
    </BrowserRouter>
  );
}
