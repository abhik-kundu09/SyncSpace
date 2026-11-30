import type { LucideIcon } from "lucide-react";

type SectionPlaceholderProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  note?: string;
};

export function SectionPlaceholder({ icon: Icon, title, description, note }: SectionPlaceholderProps) {
  return (
    <section className="rounded-card border border-border bg-surface px-6 py-16 text-center shadow-sm sm:px-10">
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-subtle text-primary"><Icon size={22} /></span>
      <h2 className="mt-4 text-base font-semibold text-text-primary">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">{description}</p>
      {note && <p className="mt-4 text-xs text-text-muted">{note}</p>}
    </section>
  );
}
