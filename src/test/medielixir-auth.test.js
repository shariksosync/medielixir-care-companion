import { describe, expect, it } from "vitest";
import { authenticateAdmin, authenticatePatient } from "@/data/medielixir-mock.js";

describe("Medielixir demo sign-in", () => {
  it("accepts only the patient demo email with valid OTP or password and rejects mobile numbers", () => {
    expect(authenticatePatient("ramprasad.bhat@example.com", "123456")).toBe(true);
    expect(authenticatePatient("RAMPRASAD.BHAT@EXAMPLE.COM", "123456", "otp")).toBe(true);
    expect(authenticatePatient("ramprasad.bhat@example.com", "Patient123", "password")).toBe(true);
    expect(authenticatePatient("9876543210", "123456")).toBe(false);
    expect(authenticatePatient("ramprasad.bhat@example.com", "000000", "otp")).toBe(false);
    expect(authenticatePatient("ramprasad.bhat@example.com", "wrong", "password")).toBe(false);
  });

  it("accepts the admin demo email without case sensitivity and rejects a wrong password", () => {
    expect(authenticateAdmin("ADMIN@MEDIELIXIR.COM", "Admin123")).toBe(true);
    expect(authenticateAdmin("admin@medielixir.com", "wrong")).toBe(false);
  });
});
