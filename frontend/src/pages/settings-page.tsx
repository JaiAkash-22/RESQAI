import * as React from "react";
import { PageFrame, PageSection } from "@/components/layout/page-frame";
import { useTheme, type Theme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

const themeOptions: readonly { id: Theme; label: string; detail: string }[] = [
  {
    id: "dark",
    label: "Dark navy",
    detail: "Default operations appearance.",
  },
  {
    id: "light",
    label: "Light",
    detail: "Same cyan and amber accents on a light surface.",
  },
  {
    id: "system",
    label: "Match system",
    detail: "Follow this device's color scheme.",
  },
];

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const groupRef = React.useRef<HTMLDivElement>(null);

  const selectTheme = (next: Theme) => {
    setTheme(next);
    window.requestAnimationFrame(() => {
      groupRef.current
        ?.querySelector<HTMLButtonElement>(`[data-theme-option="${next}"]`)
        ?.focus();
    });
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = themeOptions.findIndex((option) => option.id === theme);
    const index = currentIndex === -1 ? 0 : currentIndex;
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowDown" &&
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowUp"
    ) {
      return;
    }
    event.preventDefault();
    const direction =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next =
      themeOptions[(index + direction + themeOptions.length) % themeOptions.length];
    selectTheme(next.id);
  };

  return (
    <PageFrame
      title="Settings"
      lede="Presentation only. RESQAI does not store API keys or service credentials in the browser."
    >
      <PageSection title="Color theme">
        <div
          ref={groupRef}
          role="radiogroup"
          aria-label="Color theme"
          className="grid gap-3 sm:grid-cols-3"
          onKeyDown={onKeyDown}
        >
          {themeOptions.map((option) => {
            const selected = theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                data-theme-option={option.id}
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTheme(option.id)}
                className={cn(
                  "rounded-xl border bg-card p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "border-primary" : "hover:bg-accent",
                )}
              >
                <span className="block font-medium">{option.label}</span>
                <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                  {option.detail}
                </span>
              </button>
            );
          })}
        </div>
      </PageSection>
    </PageFrame>
  );
}
