import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { getSiteUrl, getSupabaseConfig } from "@/lib/supabase/config";

const configNames = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_ANON_KEY",
  "SITE_URL",
  "NEXT_PUBLIC_SITE_URL",
  "VERCEL_ENV",
  "VERCEL_PROJECT_PRODUCTION_URL",
];
const jwt = (role: string) =>
  `header.${Buffer.from(JSON.stringify({ role })).toString("base64url")}.signature`;

beforeEach(() => {
  configNames.forEach((name) => vi.stubEnv(name, ""));
});
afterEach(() => vi.unstubAllEnvs());

it("accepts the public key and legacy anon key, and rejects secret keys", () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://fixture.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_fixture");
  expect(getSupabaseConfig()).not.toBeNull();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", jwt("anon"));
  expect(getSupabaseConfig()).not.toBeNull();
  for (const key of [jwt("service_role"), "sb_secret_fixture", "", "malformed"]) {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", key);
    expect(getSupabaseConfig()).toBeNull();
  }
});

it.each([
  ["NEXT_PUBLIC_SUPABASE_ANON_KEY", jwt("anon")],
  ["SUPABASE_PUBLISHABLE_KEY", "sb_publishable_fixture"],
  ["SUPABASE_ANON_KEY", jwt("anon")],
])("uses the integration's %s when the preferred public key is blank", (name, key) => {
  vi.stubEnv("SUPABASE_URL", " https://fixture.supabase.co/ ");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", " ");
  vi.stubEnv(name, ` ${key} `);
  expect(getSupabaseConfig()).toEqual({ url: "https://fixture.supabase.co", key });
});

it.each(["NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_ANON_KEY"])(
  "rejects privileged keys supplied as %s",
  (name) => {
    vi.stubEnv("SUPABASE_URL", "https://fixture.supabase.co");
    for (const key of [jwt("service_role"), "sb_secret_fixture", "malformed"]) {
      vi.stubEnv(name, key);
      expect(getSupabaseConfig()).toBeNull();
    }
  },
);

it("prefers explicit public credentials and does not hide an invalid preferred key", () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://public.supabase.co");
  vi.stubEnv("SUPABASE_URL", "https://server.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_public");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_server");
  expect(getSupabaseConfig()).toEqual({
    url: "https://public.supabase.co",
    key: "sb_publishable_public",
  });
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_secret_fixture");
  expect(getSupabaseConfig()).toBeNull();
});

it("requires a trusted origin for email links in production", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("SITE_URL", "");
  expect(getSiteUrl()).toBeNull();
  for (const origin of [
    "http://evil.example",
    "https://u:p@example.com",
    "https://example.com/path",
    "https://example.com?next=evil",
  ]) {
    vi.stubEnv("SITE_URL", origin);
    expect(getSiteUrl()).toBeNull();
  }
  vi.stubEnv("SITE_URL", "https://app.example.com/");
  expect(getSiteUrl()).toBe("https://app.example.com");
});

it("uses the configured public site URL or Vercel's production origin for email links", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "app.vercel.app");
  expect(getSiteUrl()).toBe("https://app.vercel.app");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", " https://custom.example.com/ ");
  expect(getSiteUrl()).toBe("https://custom.example.com");
  vi.stubEnv("SITE_URL", "https://explicit.example.com");
  expect(getSiteUrl()).toBe("https://explicit.example.com");
  vi.stubEnv("SITE_URL", "https://example.com/untrusted-path");
  expect(getSiteUrl()).toBeNull();
});

it("requires an explicit preview origin and rejects malformed Vercel origins", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "app.vercel.app");
  expect(getSiteUrl()).toBeNull();
  vi.stubEnv("VERCEL_ENV", "production");
  for (const host of ["u:p@app.vercel.app", "app.vercel.app/path", "app.vercel.app?next=evil"]) {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", host);
    expect(getSiteUrl()).toBeNull();
  }
});
