export function EmptyState({
  title,
  description,
  heading = true,
}: {
  title: string;
  description: string;
  /** Use a paragraph when the surrounding section already has a heading. */
  heading?: boolean;
}) {
  const Title = heading ? "h2" : "p";

  return (
    <div className="rounded-xl border border-dashed bg-card/70 p-6">
      <Title className="text-base font-semibold tracking-tight">{title}</Title>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
