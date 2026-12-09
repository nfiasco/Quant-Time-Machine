import { expect, it } from "vitest";

import { validateCredentials } from "@/features/auth/validation";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  Object.entries(values).forEach(([key, value]) => data.set(key, value));
  return data;
};
const email = "person@example.com";
const password = "long-enough-1";

it.each(["sign-up", "reset-password"] as const)("asks %s to confirm the password", (mode) => {
  expect(validateCredentials(form({ email, password }), mode).fieldErrors).toEqual({
    confirmPassword: "Enter your password again.",
  });
  expect(
    validateCredentials(form({ email, password, confirmPassword: "different-1" }), mode)
      .fieldErrors,
  ).toEqual({ confirmPassword: "The passwords do not match." });
  expect(
    validateCredentials(form({ email, password, confirmPassword: password }), mode).fieldErrors,
  ).toEqual({});
});

it("does not ask sign-in to confirm the password", () => {
  expect(validateCredentials(form({ email, password }), "sign-in").fieldErrors).toEqual({});
});
