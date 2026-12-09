// Every page in the app, registered once. The sidebar, page metadata, and the
// placeholder pages all read from here. Adding a page? Add it here first
// (see GUIDELINES.md, "Adding a page").

import type { Metadata, Route } from "next";
import {
  BookOpenIcon,
  CalendarClockIcon,
  ChartLineIcon,
  Columns3Icon,
  FileTextIcon,
  FlaskConicalIcon,
  FolderOpenIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LogInIcon,
  PresentationIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserPlusIcon,
  type LucideIcon,
} from "lucide-react";

import { siteConfig } from "@/config/site";

/** Milestones that planned pages are scheduled for (doc/roadmap.md §5.2). */
export const milestones = {
  M3: { name: "Point-in-time data v1", target: "Nov 8, 2026" },
  M4: { name: "Backtester v1", target: "Nov 22, 2026" },
  M5: { name: "Web UI and CISC 498 demo", target: "Dec 2026" },
  M7: { name: "AI research assistant alpha", target: "Mar 2027" },
  M8: { name: "Bias detection and experiment tracking", target: "Apr 2027" },
  M9: { name: "Comparison and robustness", target: "May 2027" },
} as const;

export type MilestoneId = keyof typeof milestones;

/** The roadmap story that builds a page. `title` is the story's heading in doc/roadmap.md. */
export type RoadmapStory = {
  id: string;
  title: string;
  milestone: MilestoneId;
};

export type AppRoute = {
  title: string;
  href: Route;
  icon: LucideIcon;
  /** One sentence on what the page is for: page metadata and placeholder subtitle. */
  description: string;
  status: "live" | "planned";
  story?: RoadmapStory;
  /** What the finished page will do, from the story's acceptance criteria. */
  highlights?: readonly string[];
  requiresAccount?: boolean;
};

export const routes = {
  home: {
    title: "Quant Time Machine — Look back. Think forward.",
    href: "/",
    icon: CalendarClockIcon,
    description:
      "Meet Quant Time Machine: point-in-time data, reproducible backtesting, and a clearer perspective on quantitative research.",
    status: "live",
  },
  dashboard: {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboardIcon,
    description: "Start from a moment in time, the featured experiment, or your recent runs.",
    status: "live",
  },
  timeMachine: {
    title: "Time Machine",
    href: "/time-machine",
    icon: CalendarClockIcon,
    description: "Pick a moment and see what was known, and what wasn't yet.",
    status: "live",
    story: { id: "S9.2", title: "Time Machine explorer", milestone: "M3" },
    highlights: [
      "Pick a moment (09:30 ET by default), companies, and economic series.",
      "Known: the last close, the latest 10-K, 10-Q, and 8-K with acceptance times and links, and the latest macro values with release times.",
      "Not yet known: upcoming filings and later revisions, clearly marked.",
      "The URL holds the moment, companies, and series, so every view can be shared.",
    ],
  },
  backtests: {
    title: "Backtests",
    href: "/backtests",
    icon: ChartLineIcon,
    description:
      "A list of your backtest runs is planned. For now, open the builder or a run's permanent link.",
    status: "planned",
    // Each run's page is live (S9.5, S9.6); listing them waits for the run registry.
    story: { id: "S13.3", title: "Experiment history", milestone: "M8" },
    highlights: [
      "Every run you've made, to list, search, and filter by name, tag, date, and metric.",
      "Notes on each run, and runs grouped under the question they explored, with how many variants were tried.",
      "Until then, a run is reached by its permanent link, /backtests/<run_id>, which the builder opens.",
    ],
  },
  backtestBuilder: {
    title: "New backtest",
    href: "/backtests/new",
    icon: FlaskConicalIcon,
    description: "Build a backtest with a form, no code or AI required.",
    status: "live",
    story: { id: "S9.5", title: "Backtest builder", milestone: "M5" },
    highlights: [
      "Choose the universe, period, rebalance frequency, signals and their parameters, filters, weighting, benchmark, and costs.",
      "The canonical example as a one-click preset.",
      "Validation errors from the API next to the right fields.",
      "Submitting starts a run and shows its progress.",
    ],
  },
  // A run's page is /backtests/<run_id>. A dynamic route has no one address, so `href` is
  // the section it belongs to; the entry gives the page its title and description.
  backtestRun: {
    title: "Backtest run",
    href: "/backtests",
    icon: ChartLineIcon,
    description:
      "A backtest's progress while it runs, then its results: the equity curve, metrics, holdings, warnings, and the audit of every input.",
    status: "live",
    story: { id: "S9.6", title: "Backtest results page", milestone: "M5" },
  },
  revisions: {
    title: "Revisions",
    href: "/revisions",
    icon: LayersIcon,
    description: "See how an economic data point changed from its first release to today.",
    status: "live",
    story: { id: "S9.3", title: "Macro revision viewer", milestone: "M4" },
    highlights: [
      "Choose a series and an observation period to see every published value over time, as a chart and a table.",
      "The value that was visible at the Time Machine's moment is highlighted.",
      "Works for January 1990 unemployment, first reported as 5.3% and later revised to 5.4%.",
    ],
  },
  filings: {
    title: "Filings",
    href: "/filings",
    icon: FileTextIcon,
    description: "Compare when a quarter ended with when its filing actually became public.",
    status: "live",
    story: { id: "S9.4", title: "Company filing timeline", milestone: "M5" },
    highlights: [
      "A timeline of each 10-K and 10-Q's fiscal period end against EDGAR's acceptance time, with amendments beside their originals.",
      'The reporting lag of every filing, such as "published 34 days after the quarter ended", and its median per form.',
      "Opens from any company in the Time Machine, at the same knowledge time.",
    ],
  },
  experiments: {
    title: "Experiments",
    href: "/experiments",
    icon: FolderOpenIcon,
    description: "Saved experiments are planned. For now, bookmark each run's permanent link.",
    status: "planned",
    story: {
      id: "S16.5",
      title: "Save and reopen experiments",
      milestone: "M5",
    },
    highlights: [
      "Save a spec from the backtest builder and run it again later.",
      "Each saved run keeps its spec, data version, and metric summary, so it can be reproduced.",
      "Anyone can still run the canonical example without an account.",
    ],
    requiresAccount: true,
  },
  methodology: {
    title: "Methodology",
    href: "/methodology",
    icon: BookOpenIcon,
    description: "The timing rules behind every number, and what the results do and don't prove.",
    status: "live",
    story: { id: "S9.7", title: "Methodology page", milestone: "M5" },
    highlights: [
      "The timing rule for each source: daily prices, SEC filings, XBRL facts, and macro vintages.",
      "Why the store is append-only, and how data versions make runs reproducible.",
      "Known limitations: survivorship gaps, fundamentals starting in 2009–2011, and conservative defaults.",
    ],
  },
  privacy: {
    title: "Privacy",
    href: "/privacy",
    icon: ShieldCheckIcon,
    description: "What the app stores about you, why, and how to ask us to delete it.",
    status: "live",
    story: {
      id: "S16.6",
      title: "Privacy page and account deletion",
      milestone: "M5",
    },
    highlights: [
      "What the app stores (your email address and a hashed password), why, and where (Supabase).",
      "How to ask the team to delete your account.",
    ],
  },
  demo: {
    title: "Presenter guide",
    href: "/demo",
    icon: PresentationIcon,
    description:
      "The showcase demo in five steps, with what to say and a link that opens each step.",
    status: "live",
  },
  assistant: {
    title: "AI assistant",
    href: "/assistant",
    icon: SparklesIcon,
    description:
      "Ask a research question in plain English and get an experiment you can review, run, and audit.",
    status: "planned",
    story: { id: "S11.5", title: "Chat interface", milestone: "M7" },
    highlights: [
      "Turns a hypothesis into a validated experiment spec, asking clarifying questions when terms are ambiguous.",
      "You review and confirm the spec before anything runs.",
      "The conversation, plan, run status, and results on one page.",
      "Every number comes from the engine, with run IDs cited; the assistant never computes returns itself.",
    ],
  },
  compare: {
    title: "Compare",
    href: "/compare",
    icon: Columns3Icon,
    description: "Put two to four runs side by side to see which idea actually holds up.",
    status: "planned",
    story: {
      id: "S14.1",
      title: "Compare strategies side by side",
      milestone: "M9",
    },
    highlights: [
      "A metrics table, overlaid equity curves, and a diff of the specs.",
      "The difference in monthly returns, with its mean, t-statistic, and correlation.",
    ],
  },
  signIn: {
    title: "Sign in",
    href: "/sign-in",
    icon: LogInIcon,
    description: "Sign in to keep your experiments and runs.",
    status: "live",
    story: {
      id: "S16.3",
      title: "Sign-up, sign-in, and sign-out",
      milestone: "M4",
    },
  },
  signUp: {
    title: "Create account",
    href: "/sign-up",
    icon: UserPlusIcon,
    description: "Create an account to save experiments and runs.",
    status: "live",
    story: {
      id: "S16.3",
      title: "Sign-up, sign-in, and sign-out",
      milestone: "M4",
    },
  },
  forgotPassword: {
    title: "Reset your password",
    href: "/forgot-password",
    icon: LogInIcon,
    description: "Request an email link to reset your password.",
    status: "live",
  },
  resetPassword: {
    title: "Choose a new password",
    href: "/reset-password",
    icon: LogInIcon,
    description: "Set a new password for your account.",
    status: "live",
    requiresAccount: true,
  },
} satisfies Record<string, AppRoute>;

export type NavSection = { label: string; items: readonly AppRoute[] };

/** The sidebar, top to bottom. */
export const navSections: readonly NavSection[] = [
  {
    label: "Research",
    items: [
      routes.dashboard,
      routes.timeMachine,
      routes.backtestBuilder,
      routes.revisions,
      routes.filings,
    ],
  },
  { label: "Workspace", items: [routes.experiments] },
  { label: "Learn", items: [routes.methodology, routes.privacy] },
  // The AI assistant and Compare (Spring 2027) keep their routes and placeholder pages, so
  // old links work, but they're out of the sidebar until they're built.
];

/**
 * Whether a sidebar item is active: on its own page and on pages below it. "New backtest"
 * also stands for every page under /backtests (a run's results), since "Backtests" isn't
 * in the sidebar until runs can be listed.
 */
export function isNavItemActive(pathname: string, href: string): boolean {
  const under = (base: string) => pathname === base || pathname.startsWith(`${base}/`);
  if (href === routes.backtestBuilder.href) return under(routes.backtests.href);
  return under(href);
}

/** Title and description for a page's `metadata` export. */
export function routeMetadata(route: AppRoute): Metadata {
  return { title: route.title, description: route.description };
}

/** Link to a story's section of doc/roadmap.md on GitHub, using GitHub's heading anchors. */
export function storyUrl(story: RoadmapStory): string {
  const anchor = `${story.id} ${story.title}`
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/ /g, "-");
  return `${siteConfig.roadmapUrl}#${anchor}`;
}
