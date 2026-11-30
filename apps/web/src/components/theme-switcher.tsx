"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const options = [
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
  { value: "system", label: "Use system theme", Icon: Monitor },
] as const;

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-[116px] animate-pulse rounded-control border border-border bg-surface-subtle"
      />
    );
  }

  return (
    <div
      aria-label="Choose appearance"
      className="inline-flex items-center gap-1 rounded-control border border-border bg-surface p-1"
      role="group"
    >
      {options.map(({ value, label, Icon }) => {
        const active = theme === value;

        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={label}
            onClick={() => setTheme(value)}
            className={`inline-flex h-7 w-8 items-center justify-center rounded-md transition-colors ${
              active
                ? "bg-primary-subtle text-primary"
                : "text-text-muted hover:bg-surface-subtle hover:text-text-primary"
            }`}
          >
            <Icon aria-hidden="true" size={15} strokeWidth={1.8} />
          </button>
        );
      })}
    </div>
  );
}
