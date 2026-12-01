import { expect, test } from "@playwright/test";

// Runs against demo mode (no Supabase keys): progress is stored on the device.

test("tracks list links to a lesson with every section", async ({ page }) => {
  await page.goto("/tracks");
  await page.getByRole("link", { name: /Engineering Fundamentals/ }).click();
  await page.getByRole("link", { name: /Resistance and Ohm's Law/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Resistance and Ohm's Law" })).toBeVisible();
  for (const heading of ["Introduction", "Learning objectives", "Worked examples", "Knowledge check", "References"]) {
    await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
  }
});

test("completing a lesson is saved and shown on the dashboard", async ({ page }) => {
  await page.goto("/lessons/physical-quantities-and-units");
  await page.getByRole("button", { name: "Mark lesson complete" }).click();
  await expect(page.getByText("Saved on device").first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Completed" })).toBeDisabled();
  await page.goto("/dashboard");
  await expect(page.getByText("1/24")).toBeVisible();
});

test("knowledge check is scored and appears in assessments", async ({ page }) => {
  await page.goto("/lessons/voltage-and-current");
  const check = page.locator("#section-check");
  const groups = check.locator("fieldset");
  const count = await groups.count();
  for (let i = 0; i < count; i++) await groups.nth(i).getByRole("radio").first().check();
  await check.getByRole("button", { name: "Submit answers" }).click();
  await expect(check.getByText(/Score: \d+%/)).toBeVisible();
  await expect(check.getByText("Recorded on this device (demo mode).")).toBeVisible();
  await page.goto("/assessments");
  await expect(page.getByRole("heading", { level: 1, name: "Assessments" })).toBeVisible();
  await expect(page.getByRole("table")).toContainText("Charge, Current and Voltage");
});
