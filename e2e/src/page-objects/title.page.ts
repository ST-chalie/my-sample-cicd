import { expect, type Page } from "@playwright/test";

export class TitlePage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
    await this.page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await expect(
      this.page.getByRole("heading", { name: "メニュー一覧" }),
    ).toBeVisible();
  }

  async selectRegistration(): Promise<void> {
    await this.page.getByRole("button", { name: /データ登録/ }).click();
    await expect(
      this.page.getByRole("heading", { name: "データを入力してください" }),
    ).toBeVisible();
  }

  async selectDataList(): Promise<void> {
    await this.page.getByRole("button", { name: /登録データ表示/ }).click();
    await expect(
      this.page.getByRole("heading", { name: "登録データ表示" }),
    ).toBeVisible();
  }
}
