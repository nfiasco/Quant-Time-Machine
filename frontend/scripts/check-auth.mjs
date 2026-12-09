#!/usr/bin/env node
// Check that the Supabase project in your environment can answer sign-in requests.
//
// Usage (from frontend/):
//   npm run auth:check                      # reads .env.local
//   SUPABASE_URL=... SUPABASE_ANON_KEY=... npm run auth:check
//
// It sends no email address and no password. It reads only the public settings.
import { existsSync, readFileSync } from "node:fs";
import { lookup } from "node:dns/promises";

for (const file of [".env.local", ".env"]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]])
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

const env = (name) => process.env[name]?.trim() || "";
const url = env("NEXT_PUBLIC_SUPABASE_URL") || env("SUPABASE_URL");
const key =
  env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") ||
  env("NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
  env("SUPABASE_PUBLISHABLE_KEY") ||
  env("SUPABASE_ANON_KEY");
const site = env("SITE_URL") || env("NEXT_PUBLIC_SITE_URL");

let failed = false;
const ok = (text) => console.log(`  OK    ${text}`);
const bad = (text, fix) => {
  failed = true;
  console.log(`  FAIL  ${text}`);
  if (fix) console.log(`        Fix: ${fix}`);
};

console.log("Supabase Auth check\n");
if (!url) bad("No Supabase URL is set.", "Set NEXT_PUBLIC_SUPABASE_URL.");
if (!key) bad("No public Supabase key is set.", "Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
if (key.startsWith("sb_secret_"))
  bad("The key is a SECRET key.", "Use the publishable (public) key.");
if (!site) console.log("  NOTE  SITE_URL is not set. Production uses the Vercel production URL.");

if (url && key && !failed) {
  const host = new URL(url).hostname;
  try {
    await lookup(host);
    ok(`${host} exists in DNS.`);
  } catch {
    bad(
      `${host} does not exist in DNS.`,
      "The project is paused or deleted. Restore it in the Supabase dashboard, " +
        "or make a new project and put its URL and key in Vercel.",
    );
  }
  if (!failed) {
    const response = await fetch(`${new URL(url).origin}/auth/v1/settings`, {
      headers: { apikey: key },
    }).catch((error) => error);
    if (response instanceof Error) {
      bad(`Supabase did not answer: ${response.message}`, "Check the URL and your network.");
    } else if (response.status === 401 || response.status === 403) {
      bad(
        `Supabase refused the key (HTTP ${response.status}).`,
        "The URL and key must be from the same project.",
      );
    } else if (!response.ok) {
      bad(
        `Supabase answered HTTP ${response.status}.`,
        "The project may be paused. Open the Supabase dashboard and restore it.",
      );
    } else {
      const settings = await response.json();
      ok("Supabase Auth answered.");
      if (settings.disable_signup)
        bad("Sign-up is turned off.", "Auth → Providers → Email → allow new users.");
      else ok("Sign-up is allowed.");
      if (!settings.external?.email)
        bad("Email sign-in is off.", "Auth → Providers → turn on Email.");
      else ok("Email sign-in is on.");
      if (settings.mailer_autoconfirm) ok("New accounts do not need email confirmation.");
      else
        console.log(
          "  NOTE  New accounts must confirm their email. Supabase's built-in mail only\n" +
            "        sends to members of your Supabase team. For other people, set up SMTP\n" +
            "        (Auth → SMTP) or turn off 'Confirm email' for the demo.",
        );
    }
  }
}

console.log(
  failed ? "\nResult: sign-in will NOT work." : "\nResult: Supabase is ready for sign-in.",
);
process.exit(failed ? 1 : 0);
