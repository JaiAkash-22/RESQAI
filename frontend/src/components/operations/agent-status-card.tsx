import { Badge } from "@/components/ui/badge";
import type { DemoAgent } from "@/types/operations";

export function AgentStatusCard({ agent }: { agent: DemoAgent }) {
  const titleId = `${agent.id}-title`;

  return (
    <article
      className="rounded-xl border bg-card p-4 shadow-xs"
      aria-labelledby={titleId}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 id={titleId} className="font-semibold leading-snug">
          {agent.name}
        </h3>
        <Badge variant="outline">Idle</Badge>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{agent.role}</p>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex items-start justify-between gap-3">
          <dt className="text-muted-foreground">Pipeline</dt>
          <dd className="text-right">No execution pipeline connected</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="text-muted-foreground">Last run</dt>
          <dd>Never</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        DEMO DATA. This agent has not executed.
      </p>
    </article>
  );
}
