"use client";

import { useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAppStore } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  const hydrated = useAppStore((state) => state.hydrated);
  const setHydrated = useAppStore((state) => state.setHydrated);

  useEffect(() => {
    const finish = () => setHydrated(true);
    const unsub = useAppStore.persist.onFinishHydration(finish);
    if (useAppStore.persist.hasHydrated()) finish();
    return unsub;
  }, [setHydrated]);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark">
      <TooltipProvider>
        {children}
        {!hydrated ? (
          <div className="pointer-events-none fixed inset-x-0 top-0 z-50 bg-black/80 px-4 py-2 text-center text-xs text-muted-foreground">
            Carregando a operação...
          </div>
        ) : null}
        <Toaster theme="dark" />
      </TooltipProvider>
    </ThemeProvider>
  );
}
