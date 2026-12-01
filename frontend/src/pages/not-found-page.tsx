import { Link } from "react-router";
import { PageFrame } from "@/components/layout/page-frame";

export function NotFoundPage() {
  return (
    <PageFrame
      title="Page not found"
      lede="This URL is not part of the RESQAI operations centre."
    >
      <p>
        <Link
          to="/"
          className="rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Return to the dashboard
        </Link>
      </p>
    </PageFrame>
  );
}
