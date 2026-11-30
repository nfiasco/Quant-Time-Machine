"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

type WindowLink = { href: `/filings?${string}`; label: string };

type WindowNavProps = {
  /** The window two years earlier with a filing, or null when there's none. */
  earlier: WindowLink | null;
  /** The next window with a filing, up to the two years before T, or null. */
  later: WindowLink | null;
};

/**
 * Moves the filing timeline's window by two years, keeping T (S9.4). They're links, so
 * they open in a new tab and show their address. A plain click renders the page again in
 * a transition instead, with `data-pending` dimming the old window until the next one is
 * ready (GUIDELINES.md §6).
 */
export function WindowNav({ earlier, later }: WindowNavProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  if (!earlier && !later) return null;

  function go(event: React.MouseEvent<HTMLAnchorElement>, href: WindowLink["href"]) {
    // Let the browser handle new tabs and windows.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    startTransition(() => router.push(href, { scroll: false }));
  }

  return (
    <nav
      aria-label="Move the window"
      data-pending={isPending ? "" : undefined}
      className="flex items-center gap-2"
    >
      {earlier ? (
        <Button asChild variant="outline" size="sm">
          <Link href={earlier.href} scroll={false} onClick={(event) => go(event, earlier.href)}>
            <ChevronLeftIcon data-icon="inline-start" />
            Earlier<span className="sr-only">: {earlier.label}</span>
          </Link>
        </Button>
      ) : null}
      {later ? (
        <Button asChild variant="outline" size="sm">
          <Link href={later.href} scroll={false} onClick={(event) => go(event, later.href)}>
            Later<span className="sr-only">: {later.label}</span>
            <ChevronRightIcon data-icon="inline-end" />
          </Link>
        </Button>
      ) : null}
    </nav>
  );
}
