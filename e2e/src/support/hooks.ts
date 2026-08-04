import { After, Before, setDefaultTimeout, Status } from "@cucumber/cucumber";
import { chromium } from "@playwright/test";

import { e2eEnvironment } from "../config/environment.js";
import { E2EWorld } from "./world.js";

// 環境変数で指定されたデフォルトタイムアウトを設定
setDefaultTimeout(e2eEnvironment.defaultTimeoutMilliseconds);

// 事前処理
Before(async function (this: E2EWorld) {
  // Playwrightのブラウザを起動し、新しいコンテキストとページを作成
  this.browser = await chromium.launch({
    // 環境変数でヘッドレスモードを切り替える
    headless: e2eEnvironment.headless,
  });
  // 日本語ロケールと環境変数で指定されたタイムゾーンを設定
  this.context = await this.browser.newContext({
    locale: "ja-JP",
    timezoneId: e2eEnvironment.timezoneId,
  });
  // 新しいページを作成
  this.page = await this.context.newPage();
});

// 事後処理
After(async function (this: E2EWorld, { result }) {
  if (result?.status === Status.FAILED && this.page) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    await this.attach(screenshot, "image/png");
  }

  await this.context?.close();
  await this.browser?.close();
});
