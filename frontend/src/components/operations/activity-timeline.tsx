import { EmptyState } from "@/components/operations/empty-state";
import type { DemoActivity } from "@/types/operations";

export function ActivityTimeline({
  items,
}: {
  items: readonly DemoActivity[];
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No sample activity"
        description="The demo activity log is empty. No live feed is connected."
      />
    );
  }

  return (
    <ol className="space-y-4 border-l border-border pl-4" aria-label="Recent activity">
      {items.map((item) => (
        <li key={item.id} className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            {item.timeLabel}
          </p>
          <p className="font-medium">{item.title}</p>
          <p className="text-sm leading-6 text-muted-foreground">{item.detail}</p>
        </li>
      ))}
    </ol>
  );
}
