import { expect, type Page } from "@playwright/test";

import type { UserInput } from "../model/user-input.js";

export class RegistrationPage {
  constructor(private readonly page: Page) {}

  async register(user: UserInput): Promise<void> {
    const submitButton = this.page.getByRole("button", { name: "送信" });
    await expect(submitButton).toBeDisabled();

    await this.page.getByLabel("名前").fill(user.name);
    await this.page.getByLabel("年齢").fill(user.age);
    await this.page.getByLabel("電話番号").fill(user.phoneNumber);
    await this.page.getByLabel("生年月日").fill(user.birthDate);

    await expect(submitButton).toBeEnabled();
    await submitButton.click();
    await expect(this.page.getByRole("status")).toContainText(
      /ID \d+ で登録しました。/,
    );
  }

  async returnToTitle(): Promise<void> {
    await this.page.getByRole("button", { name: /戻る/ }).click();
    await expect(
      this.page.getByRole("heading", { name: "メニュー一覧" }),
    ).toBeVisible();
  }
}
