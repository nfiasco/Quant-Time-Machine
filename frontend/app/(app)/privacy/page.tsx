import { ArrowUpRightIcon } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { routeMetadata, routes } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export const metadata = routeMetadata(routes.privacy);

// Keep every sentence true of the app as it is. Accounts live in Supabase Auth; the API
// stores backtest runs by spec, with no link to an account (S16.5 is not built yet).
const STORED: readonly { what: string; where: string; why: string }[] = [
  {
    what: "Your email address, a hashed password, and sign-in records",
    where: "Supabase Auth, a hosted sign-in service",
    why: "To create your account and sign you in. Supabase keeps only a hash, not the password itself. It also records when you sign in, and the IP address and browser of each sign-in.",
  },
  {
    what: "Session cookies",
    where: "Your browser",
    why: "To keep you signed in between pages and visits.",
  },
  {
    what: "Your theme choice (light or dark)",
    where: "Your browser's local storage",
    why: "To show the theme you picked. It does not identify you.",
  },
  {
    what: "Whether the sidebar is open",
    where: "A cookie in your browser",
    why: "To keep the layout you chose. It does not identify you.",
  },
];

/** The privacy page (S16.6): what the app stores, why, who sees it, and how to delete it. */
export default function PrivacyPage() {
  const issuesUrl = `${siteConfig.repoUrl}/issues`;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={routes.privacy.title} description={routes.privacy.description} />

      <Card id="stored">
        <CardHeader>
          <CardTitle>
            <h2>What the app stores about you</h2>
          </CardTitle>
          <CardDescription>
            Only what it needs to sign you in. You can use the research tools without an account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col gap-3 text-sm">
            {STORED.map((item) => (
              <div key={item.what} className="flex flex-col gap-0.5 rounded-lg border p-3">
                <dt className="font-medium">{item.what}</dt>
                <dd className="text-muted-foreground">
                  <span className="text-foreground">Where:</span> {item.where}.{" "}
                  <span className="text-foreground">Why:</span> {item.why}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card id="runs">
        <CardHeader>
          <CardTitle>
            <h2>What is not linked to you</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm text-pretty">
          <p>
            <span className="font-medium">Backtest runs.</span> The API server stores each run by
            its spec, not by account. A run is not linked to your account, and anyone with a
            run&apos;s link can open it.
          </p>
          <p>
            <span className="font-medium">Saved experiments.</span> The app does not store these
            yet. Saving to your account comes in a later release.
          </p>
        </CardContent>
      </Card>

      <Card id="access">
        <CardHeader>
          <CardTitle>
            <h2>Who can see your data</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-pretty">
          <p>
            The project team, through the Supabase dashboard. Supabase holds this data for us. Our
            hosting services (Vercel and Railway) keep request logs, such as IP addresses, to run
            the app. The app has no advertising and no analytics.
          </p>
        </CardContent>
      </Card>

      <Card id="delete">
        <CardHeader>
          <CardTitle>
            <h2>How to delete your account</h2>
          </CardTitle>
          <CardDescription>The app has no delete button yet.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm text-pretty">
          <ol className="flex list-decimal flex-col gap-1 pl-5 marker:text-muted-foreground">
            <li>
              Open an issue on the project&apos;s GitHub page, or contact a team member. Ask us to
              delete your account.
            </li>
            <li>We delete your account in the Supabase dashboard.</li>
          </ol>
          <a
            href={issuesUrl}
            target="_blank"
            rel="noreferrer"
            className="flex w-fit items-center gap-1 rounded-sm font-medium underline-offset-4 hover:underline"
          >
            Open the project&apos;s issues
            <ArrowUpRightIcon className="size-3.5" aria-hidden />
            <span className="sr-only">(opens on GitHub)</span>
          </a>
          <p className="text-xs text-muted-foreground">
            Do not put your password or other private details in a public issue.
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
        <p>{siteConfig.disclaimer}</p>
        <p>{siteConfig.fredNotice}</p>
      </div>
    </div>
  );
}
