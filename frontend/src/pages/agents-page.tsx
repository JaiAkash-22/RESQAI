import { AgentStatusCard } from "@/components/operations/agent-status-card";
import { PageFrame, PageSection } from "@/components/layout/page-frame";
import { demoAgents } from "@/data/demo-catalog";

export function AgentsPage() {
  return (
    <PageFrame
      title="Agent center"
      lede="Configured sample agents are idle. Nothing in this centre starts or monitors a live run."
    >
      <PageSection title="Standby roster">
        <div className="grid gap-4 md:grid-cols-2">
          {demoAgents.map((agent) => (
            <AgentStatusCard key={agent.id} agent={agent} />
          ))}
        </div>
      </PageSection>
    </PageFrame>
  );
}
