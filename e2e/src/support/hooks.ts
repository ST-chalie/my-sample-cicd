import { After, Before, setDefaultTimeout, Status } from "@cucumber/cucumber";
import { chromium } from "@playwright/test";

import { E2EWorld } from "./world.js";

setDefaultTimeout(30_000);

Before(async function (this: E2EWorld) {
  this.browser = await chromium.launch({
    headless: process.env.HEADED !== "true",
  });
  this.context = await this.browser.newContext({
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
  });
  this.page = await this.context.newPage();
});

After(async function (this: E2EWorld, { result }) {
  if (result?.status === Status.FAILED && this.page) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    await this.attach(screenshot, "image/png");
  }

  await this.context?.close();
  await this.browser?.close();
});
