import {After, Before, setDefaultTimeout, Status} from "@cucumber/cucumber";
import {chromium} from "@playwright/test";

import {E2EWorld} from "./world.js";

// デフォルトのタイムアウトを30秒に設定
setDefaultTimeout(30_000);

//事前処理
Before(async function (this: E2EWorld) {
    // Playwrightのブラウザを起動し、新しいコンテキストとページを作成
    this.browser = await chromium.launch({
        // ヘッドレスモードの設定
        headless: process.env.HEADED !== "true",
    });
    // 日本語ロケールと東京タイムゾーンを設定
    this.context = await this.browser.newContext({
        locale: "ja-JP",
        timezoneId: "Asia/Tokyo",
    });
    // 新しいページを作成
    this.page = await this.context.newPage();
});

//事後処理
After(async function (this: E2EWorld, {result}) {
    if (result?.status === Status.FAILED && this.page) {
        const screenshot = await this.page.screenshot({fullPage: true});
        this.attach(screenshot, "image/png");
    }

    await this.context?.close();
    await this.browser?.close();
});
