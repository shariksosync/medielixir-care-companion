import { describe, expect, it } from "vitest";
import { authenticateAdmin, authenticatePatient } from "@/data/medielixir-mock.js";

describe("Medielixir demo sign-in", () => {
  it("accepts only the provided patient demo mobile and OTP", () => {
    expect(authenticatePatient("9876543210", "123456")).toBe(true);
    expect(authenticatePatient("9876543210", "000000")).toBe(false);
  });

  it("accepts the admin demo email without case sensitivity and rejects a wrong password", () => {
    expect(authenticateAdmin("ADMIN@MEDIELIXIR.COM", "Admin123")).toBe(true);
    expect(authenticateAdmin("admin@medielixir.com", "wrong")).toBe(false);
  });
});