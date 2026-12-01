interface MetricCardProps {
  label: string;
  value: number | string;
  /** Visible explanation. Callers must say when a figure is a sample. */
  detail: string;
}

export function MetricCard({ label, value, detail }: MetricCardProps) {
  return (
    <article className="rounded-xl border bg-card p-4 shadow-xs">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
        DEMO DATA
      </p>
      <h3 className="mt-2 text-sm font-medium text-muted-foreground">{label}</h3>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{detail}</p>
    </article>
  );
}
