import * as React from "react";
import { Layers } from "lucide-react";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { env } from "@/lib/env";

interface AppShellProps {
  children: React.ReactNode;
  badgeText?: string;
}

export function AppShell({ children, badgeText = "Starter" }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Layers className="size-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight sm:text-base">
              {env.appName}
            </span>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {badgeText}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
