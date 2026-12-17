import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { describe, expect, it } from "vitest";

const env = loadEnv("test", process.cwd(), "VITE_");
const client = createClient(
  env["VITE_SUPABASE_URL"]!,
  env["VITE_SUPABASE_PUBLISHABLE_KEY"]!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const request = {
  full_name: "Security validation test",
  phone: "4785550100",
  email: "security-test@example.com",
  service: "Fencing",
  details: "Security validation test; this invalid request must not be saved.",
  contact_method: "Phone",
};

describe("Public estimate request protection", () => {
  it.each([
    ["blank name", { full_name: "   " }],
    ["oversized name", { full_name: "x".repeat(121) }],
    ["short phone", { phone: "123456" }],
    ["oversized phone", { phone: "1".repeat(31) }],
    ["invalid email", { email: "not-an-email" }],
    ["oversized email", { email: `${"x".repeat(200)}@example.com` }],
    ["blank details", { details: "   " }],
    ["oversized details", { details: "x".repeat(3001) }],
    ["unknown service", { service: "Invalid service" }],
    ["unknown contact method", { contact_method: "Invalid method" }],
  ])("rejects %s at the database", async (_name, invalid) => {
    const { error } = await client.from("estimate_requests").insert({ ...request, ...invalid });
    expect(error?.code).toBe("42501");
  });

  it("does not expose submitted requests to visitors", async () => {
    const { data, error } = await client.from("estimate_requests").select("id");
    expect(error === null ? data : []).toEqual([]);
    if (error) expect(error.code).toBe("42501");
  });
});