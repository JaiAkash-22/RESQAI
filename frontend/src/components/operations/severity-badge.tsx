import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { Priority } from "@/types/operations";

const labels: Record<Priority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  info: "Info",
};

const variants: Record<Priority, NonNullable<BadgeProps["variant"]>> = {
  critical: "destructive",
  high: "warning",
  medium: "secondary",
  low: "outline",
  info: "success",
};

export function SeverityBadge({ priority }: { priority: Priority }) {
  return <Badge variant={variants[priority]}>{labels[priority]}</Badge>;
}
