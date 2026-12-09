import Link from "next/link";
import { connection } from "next/server";
import { FlaskConicalIcon, InfoIcon } from "lucide-react";

import { ErrorState } from "@/components/feedback/error-state";
import { PlannedPage } from "@/components/feedback/planned-page";
import { RetryButton } from "@/components/feedback/retry-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { routeMetadata, routes } from "@/config/navigation";
import { requireAccount } from "@/features/auth/session";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { canonicalPreset } from "@/features/backtests/presets";
import { classifyIdentityFailure } from "@/features/experiments/identity-check";
import { getApiIdentity } from "@/lib/api/account";
import { settle } from "@/lib/api/errors";

export const metadata = routeMetadata(routes.experiments);

/**
 * Saved experiments (S16.5, planned). Supabase verifies the user first (`requireAccount`);
 * then the API checks the same account. If the API has no account checks set up or can't
 * be reached, the page still renders, with a notice: nothing on it is private yet. A
 * rejected token or a different user ID is a real error.
 */
export default async function ExperimentsPage() {
  await connection(); // Per user, per request: never prerendered.
  const user = await requireAccount(routes.experiments.href);
  const identity = await settle(getApiIdentity(user.id));

  if (!identity.ok) {
    const check = classifyIdentityFailure(identity.failure);
    if (check === "unverified") {
      return (
        <ErrorState
          title="Your account could not be verified"
          description="Sign out, then sign in again."
          actions={<SignOutButton />}
        />
      );
    }
    if (check === "failed") {
      return (
        <ErrorState
          title="Account check failed"
          description={
            identity.failure.kind === "response"
              ? identity.failure.message
              : "We couldn't reach the account service. Try again."
          }
          actions={<RetryButton />}
        />
      );
    }
  }

  return (
    <PlannedPage route={routes.experiments}>
      <Alert variant="info" role="note">
        <InfoIcon />
        <AlertTitle>Saving isn&apos;t available yet</AlertTitle>
        <AlertDescription>
          <p>
            You&apos;re signed in{user.email ? ` as ${user.email}` : ""}. Saving experiments to your
            account comes in a later release (story S16.5). For now, each run has a permanent link.
            Bookmark a run&apos;s page to come back to it.
          </p>
          <Button asChild size="sm" variant="outline" className="no-underline!">
            <Link href={`/backtests/new?preset=${canonicalPreset.id}`}>
              <FlaskConicalIcon data-icon="inline-start" />
              Open the example backtest
            </Link>
          </Button>
        </AlertDescription>
      </Alert>
    </PlannedPage>
  );
}
