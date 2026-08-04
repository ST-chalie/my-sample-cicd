import { expect, type Page } from "@playwright/test";

import type { UserInput } from "../model/user-input.js";

export class DataListPage {
  constructor(private readonly page: Page) {}

  async expectUserToBeDisplayed(user: UserInput): Promise<void> {
    const row = this.page.locator("tbody tr").filter({ hasText: user.name });

    await expect(row).toBeVisible();
    await expect(row).toContainText(user.name);
    await expect(row).toContainText(user.age);
    await expect(row).toContainText(user.phoneNumber);
    await expect(row).toContainText(user.birthDate);

    const cells = row.locator("td");
    await expect(cells).toHaveCount(7);
    await expect(cells.nth(5)).not.toHaveText("");
    await expect(cells.nth(6)).not.toHaveText("");
  }
}
