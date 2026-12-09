import Link from "next/link";
import { FlaskConicalIcon, PlusIcon } from "lucide-react";

import { PlannedPage } from "@/components/feedback/planned-page";
import { Button } from "@/components/ui/button";
import { routeMetadata, routes } from "@/config/navigation";
import { canonicalPreset } from "@/features/backtests/presets";

export const metadata = routeMetadata(routes.backtests);

/** A list of runs waits for the run registry (S13.3); until then, point to the builder. */
export default function BacktestsPage() {
  return (
    <PlannedPage
      route={routes.backtests}
      actions={
        <>
          <Button asChild variant="outline">
            <Link href={`/backtests/new?preset=${canonicalPreset.id}`}>
              <FlaskConicalIcon data-icon="inline-start" />
              Open the example
            </Link>
          </Button>
          <Button asChild>
            <Link href={routes.backtestBuilder.href}>
              <PlusIcon data-icon="inline-start" />
              Open the builder
            </Link>
          </Button>
        </>
      }
    />
  );
}
