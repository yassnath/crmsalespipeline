import { expect, test } from "@playwright/test";

test("sign in -> create lead -> convert -> move stage -> create quote -> mark sent", async ({ page }) => {
  const unique = Date.now();
  const leadName = `Lead E2E ${unique}`;
  const dealTitle = `Deal E2E ${unique}`;

  await page.goto("/auth/sign-in");
  await page.getByLabel("Email").fill("sales@solvix.dev");
  await page.getByLabel("Password").fill("Demo12345!");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/app/);
  await page.goto("/app/leads");

  await page.getByRole("button", { name: "New Lead" }).click();
  await page.getByLabel("Name").fill(leadName);
  await page.getByLabel("Phone").fill("081234567890");
  await page.getByLabel("Email").fill(`lead${unique}@example.com`);
  await page.getByRole("button", { name: "Save lead" }).click();

  await page.getByRole("link", { name: leadName }).first().click();
  await expect(page).toHaveURL(/\/app\/leads\//);

  await page.getByLabel("Company").fill(`Company ${unique}`);
  await page.getByLabel("Contact person").fill(`Person ${unique}`);
  await page.getByLabel("Deal title").fill(dealTitle);
  await page.getByRole("button", { name: "Convert now" }).click();

  await expect(page).toHaveURL(/\/app\/deals\//);
  await page.getByRole("button", { name: /Move to/ }).click();
  await page.getByRole("link", { name: "Generate quote" }).click();

  await expect(page).toHaveURL(/\/app\/quotes/);
  await page.getByPlaceholder("Service / item description").fill("CRM implementation package");
  await page.getByRole("button", { name: "Create quote" }).click();

  await expect(page.getByText(/Q-\d{4}-/).first()).toBeVisible();
  await page.getByRole("button", { name: "Mark Sent" }).first().click();
  await expect(page.getByText("SENT").first()).toBeVisible();
});
