import * as React from "react";
import { Menu, Radar, X } from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { LoadingState } from "@/components/operations/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";
import { navigationLabel, navigationRoutes } from "@/routes/route-config";

/**
 * Operations frame shared by every route.
 * Navigation is rendered from navigationRoutes
 * to avoid maintaining duplicate navigation definitions.
 */
export function AppShell() {
  const location = useLocation();
  const [navOpen, setNavOpen] = React.useState(false);
  const sidebarRef = React.useRef<HTMLElement>(null);

  const sectionLabel = navigationLabel(location.pathname);

  /**
   * Close the mobile sidebar when browser back/forward navigation occurs.
   * The state update happens inside an external event callback.
   */
  React.useEffect(() => {
    const handlePopState = () => {
      setNavOpen(false);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  /**
   * Manage keyboard interaction while the mobile sidebar is open.
   */
  React.useEffect(() => {
    if (!navOpen) return;

    sidebarRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNavOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [navOpen]);

  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {navOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-background/70 lg:hidden"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
        />
      )}

      <aside
        id="app-sidebar"
        ref={sidebarRef}
        tabIndex={-1}
        className={cn(
          "z-40 w-64 shrink-0 flex-col border-r bg-card outline-none lg:static lg:z-auto lg:flex",
          navOpen ? "fixed inset-y-0 left-0 flex" : "hidden",
        )}
      >
        <div className="flex h-14 items-center gap-2.5 border-b px-4">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Radar className="size-4" aria-hidden="true" />
          </span>

          <span className="text-sm font-semibold tracking-tight">
            {env.appName}
          </span>
        </div>

        <nav
          aria-label="Primary"
          className="flex-1 space-y-1 overflow-y-auto p-3"
        >
          {navigationRoutes.map((route) => {
            const Icon = route.icon;

            return (
              <NavLink
                key={route.path}
                to={route.path}
                end={route.end}
                onClick={() => setNavOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )
                }
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {route.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-expanded={navOpen}
              aria-controls="app-sidebar"
              aria-label={
                navOpen ? "Close navigation menu" : "Open navigation menu"
              }
              onClick={() => setNavOpen((open) => !open)}
            >
              {navOpen ? <X /> : <Menu />}
            </Button>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {sectionLabel}
              </p>

              <p className="truncate text-xs text-muted-foreground lg:hidden">
                {env.appName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="warning">DEMO DATA</Badge>
            <ThemeToggle />
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8"
        >
          <React.Suspense
            fallback={
              <LoadingState
                title="Loading section"
                description="The page module is loading. No data request is in flight."
              />
            }
          >
            <Outlet />
          </React.Suspense>
        </main>
      </div>
    </div>
  );
}

