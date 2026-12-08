import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MedielixirApp } from "@/components/medielixir/MedielixirApp.jsx";
import { makeInitialData } from "@/data/medielixir-mock.js";
import { toCsv } from "@/lib/medielixir-utils.js";

function loginAsPatient() {
  fireEvent.click(screen.getByRole("button", { name: /Fill demo details/i }));
  fireEvent.click(screen.getByRole("button", { name: /^Continue as Patient$/i }));
}

function loginAsAdmin() {
  fireEvent.click(screen.getByRole("button", { name: /^Admin Login$/i }));
  fireEvent.click(screen.getByRole("button", { name: /Fill demo details/i }));
  fireEvent.click(screen.getByRole("button", { name: /Sign in to Admin/i }));
}

describe("Medielixir complete frontend workflows", () => {
  it("contains all required sample records in makeInitialData", () => {
    const initial = makeInitialData();
    expect(initial.patients.length).toBeGreaterThanOrEqual(8);
    expect(initial.doctors.length).toBeGreaterThanOrEqual(4);
    expect(initial.camps.length).toBeGreaterThanOrEqual(5);
    expect(initial.medicines.length).toBeGreaterThanOrEqual(12);
    expect(initial.notifications.length).toBeGreaterThanOrEqual(10);
    expect(initial.alerts.length).toBeGreaterThanOrEqual(4);
    const contactCount = initial.patients.reduce(
      (sum, patient) => sum + patient.emergencyContacts.length,
      0,
    );
    expect(contactCount).toBeGreaterThanOrEqual(5);
  });

  it("supports email-only patient login with OTP and password choice, medicine updates, contacts CRUD, camp registration, and SOS simulation", () => {
    render(<MedielixirApp />);
    expect(screen.queryByLabelText(/Mobile number/i)).not.toBeInTheDocument();

    // Verify patient password login works
    fireEvent.click(screen.getByRole("button", { name: /^Password$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Fill demo details/i }));
    expect(screen.getByLabelText(/Email address/i)).toHaveValue("ramprasad.bhat@example.com");
    fireEvent.click(screen.getByRole("button", { name: /^Continue as Patient$/i }));
    expect(screen.getByText(/Ramprasad Krishnaraj Bhat/i)).toBeInTheDocument();

    // Log out and verify OTP email login also works
    fireEvent.click(screen.getByRole("button", { name: /^More$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Log out/i }));
    loginAsPatient();

    // Home dashboard shows patient name and greeting
    expect(screen.getByText(/Ramprasad Krishnaraj Bhat/i)).toBeInTheDocument();
    expect(screen.getByText(/MED-26001/i)).toBeInTheDocument();

    // Mark a scheduled medicine as taken on Home
    const markTakenButtons = screen.getAllByRole("button", { name: /Mark taken/i });
    fireEvent.click(markTakenButtons[0]!);
    expect(screen.getByText(/marked as taken/i)).toBeInTheDocument();

    // Navigate to Health Profile and verify treating doctor and current medications
    fireEvent.click(screen.getByRole("button", { name: /^Health$/i }));
    expect(screen.getByText(/Current medications/i)).toBeInTheDocument();
    expect(screen.getByText(/Dr\. Meera Iyer/i)).toBeInTheDocument();

    // Navigate to Medical Camps and register for Family Health Check-up
    fireEvent.click(screen.getByRole("button", { name: /^Camps$/i }));
    expect(screen.getByText(/Family Health Check-up/i)).toBeInTheDocument();
    const registerButtons = screen.getAllByRole("button", { name: /^Register$/i });
    fireEvent.click(registerButtons[0]!);
    expect(screen.getByText(/camp registration is confirmed/i)).toBeInTheDocument();

    // Manage emergency contacts via More -> Emergency contacts
    fireEvent.click(screen.getByRole("button", { name: /^More$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Emergency contacts/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add contact/i }));
    const contactDialog = screen.getByRole("dialog", { name: /Add emergency contact/i });
    fireEvent.change(within(contactDialog).getByLabelText(/Contact name/i), {
      target: { value: "Ramesh Kulkarni" },
    });
    fireEvent.change(within(contactDialog).getByLabelText(/Mobile number/i), {
      target: { value: "+91 98209 12345" },
    });
    fireEvent.click(within(contactDialog).getByRole("button", { name: /Save contact/i }));
    expect(screen.getByText("Ramesh Kulkarni")).toBeInTheDocument();

    // Navigate to Emergency support and trigger Fall-risk + I'm Safe
    fireEvent.click(screen.getByRole("button", { name: /^More$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Emergency support/i }));
    fireEvent.click(screen.getByRole("button", { name: /I have fallen/i }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/Ramprasad Krishnaraj Bhat/i)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: /Trigger simulated alert/i }));

    expect(screen.getByRole("heading", { name: /Emergency Alert Triggered/i })).toBeInTheDocument();
    expect(screen.getByText(/Emergency contacts notified \(Simulation\)/i)).toBeInTheDocument();

    // Patient marks themselves safe
    fireEvent.click(screen.getByRole("button", { name: /I’m safe/i }));
    expect(screen.getByText(/Marked as safe/i)).toBeInTheDocument();

    // Log out back to login screen
    fireEvent.click(screen.getByRole("button", { name: /^More$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Log out/i }));
    expect(screen.getByText(/Welcome to your care circle/i)).toBeInTheDocument();
  }, 15000);

  it("reflects Admin medicine, camp, and notification updates immediately in the Patient app", () => {
    render(<MedielixirApp />);
    loginAsAdmin();

    // Add a new medicine for Ramprasad Krishnaraj Bhat
    const nav = screen.getByRole("navigation", { name: /Admin navigation/i });
    fireEvent.click(within(nav).getByRole("button", { name: /^Medicines$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add medicine/i }));

    const formDialog = screen.getByRole("dialog", { name: /Assign medicine/i });
    fireEvent.change(within(formDialog).getByLabelText(/Medicine name/i), {
      target: { value: "Rosuvastatin" },
    });
    fireEvent.change(within(formDialog).getByLabelText(/Dosage/i), {
      target: { value: "10 mg" },
    });
    fireEvent.change(within(formDialog).getByLabelText(/Schedule · 24-hour times/i), {
      target: { value: "21:30" },
    });
    fireEvent.change(within(formDialog).getByLabelText(/Instructions/i), {
      target: { value: "Take at bedtime" },
    });
    fireEvent.click(within(formDialog).getByRole("button", { name: /Create record/i }));
    expect(screen.getByText("Rosuvastatin")).toBeInTheDocument();

    // Create a new medical camp
    fireEvent.click(within(nav).getByRole("button", { name: /^Medical camps$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Schedule camp/i }));
    const campDialog = screen.getByRole("dialog", { name: /Schedule medical camp/i });
    fireEvent.change(within(campDialog).getByLabelText(/Camp name/i), {
      target: { value: "Bandra Senior Care Camp" },
    });
    fireEvent.change(within(campDialog).getByLabelText(/Venue/i), {
      target: { value: "Pali Hill Hall" },
    });
    fireEvent.change(within(campDialog).getByLabelText(/Full address/i), {
      target: { value: "Pali Hill, Bandra West, Mumbai 400050" },
    });
    fireEvent.click(within(campDialog).getByRole("button", { name: /Create record/i }));
    expect(screen.getByText("Bandra Senior Care Camp")).toBeInTheDocument();

    // Send a notification to Ramprasad
    fireEvent.click(within(nav).getByRole("button", { name: /^Notifications$/i }));
    fireEvent.change(screen.getByLabelText(/Notification title/i), {
      target: { value: "Clinic Check-in Update" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Write a clear, helpful update/i), {
      target: { value: "Please carry your fasting blood report tomorrow." },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send notification/i }));
    expect(screen.getByText(/Update shared with/i)).toBeInTheDocument();

    // Log out from Admin and log in as Patient
    fireEvent.click(screen.getAllByRole("button", { name: /Log out/i })[0]!);
    loginAsPatient();

    // Verify Admin-created medicine, camp, and notification immediately appear in Patient app
    fireEvent.click(screen.getByRole("button", { name: /^Medicines$/i }));
    expect(screen.getByText("Rosuvastatin")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Camps$/i }));
    expect(screen.getByText("Bandra Senior Care Camp")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Notifications/i }));
    expect(screen.getByText("Clinic Check-in Update")).toBeInTheDocument();
  }, 15000);

  it("supports updating Admin demo password in Settings and signing back in with it", () => {
    render(<MedielixirApp />);
    loginAsAdmin();

    const nav = screen.getByRole("navigation", { name: /Admin navigation/i });
    fireEvent.click(within(nav).getByRole("button", { name: /^Settings$/i }));
    fireEvent.change(screen.getByLabelText(/Change demo password/i), {
      target: { value: "Medielixir2026" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save settings/i }));

    // Log out and sign in with updated demo password
    fireEvent.click(screen.getAllByRole("button", { name: /Log out/i })[0]!);
    fireEvent.click(screen.getByRole("button", { name: /^Admin Login$/i }));
    fireEvent.change(screen.getByLabelText(/Work email/i), {
      target: { value: "admin@medielixir.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "Medielixir2026" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign in to Admin/i }));
    expect(screen.getByText(/Good morning, team/i)).toBeInTheDocument();
  });

  it("formats CSV reports cleanly with quoted fields", () => {
    const csv = toCsv(
      [{ patient: 'Bhat, "Ram"', id: "MED-26001" }],
      [
        { key: "patient", label: "Patient" },
        { key: "id", label: "ID" },
      ],
    );
    expect(csv).toBe('"Patient","ID"\n"Bhat, ""Ram""","MED-26001"');
  });
});
