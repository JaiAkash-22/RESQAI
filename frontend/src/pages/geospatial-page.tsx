import { SeverityBadge } from "@/components/operations/severity-badge";
import { PageFrame, PageSection } from "@/components/layout/page-frame";
import { demoZones } from "@/data/demo-catalog";

export function GeospatialPage() {
  return (
    <PageFrame
      title="Geospatial intelligence"
      lede="Schematic sectors from the demo catalog. This page is not a map and does not measure positions."
    >
      <PageSection title="Schematic sectors">
        <p className="text-sm leading-6 text-muted-foreground">
          These names are DEMO DATA labels. They are not georeferenced, and no
          accuracy figure is available because no measurement was made.
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {demoZones.map((zone) => (
            <li key={zone.id} className="rounded-xl border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-medium">{zone.name}</h3>
                <SeverityBadge priority={zone.priority} />
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {zone.note}
              </p>
            </li>
          ))}
        </ul>
      </PageSection>
    </PageFrame>
  );
}
