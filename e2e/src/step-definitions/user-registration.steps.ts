import { Given, Then, When } from "@cucumber/cucumber";

import { DataListPage } from "../page-objects/data-list.page.js";
import { RegistrationPage } from "../page-objects/registration.page.js";
import { TitlePage } from "../page-objects/title.page.js";
import { E2EWorld } from "../support/world.js";

Given(
  "タイトル画面で「データ登録」を選択する",
  async function (this: E2EWorld) {
    const titlePage = new TitlePage(this.currentPage);
    await titlePage.open();
    await titlePage.selectRegistration();
  },
);

When("シナリオ用のデータを登録する", async function (this: E2EWorld) {
  const uniqueSuffix = Date.now().toString().slice(-8);
  this.testUser = {
    name: `E2Eユーザー${uniqueSuffix}`,
    age: "29",
    phoneNumber: `070-${uniqueSuffix.slice(0, 4)}-${uniqueSuffix.slice(4)}`,
    birthDate: "19960810",
  };

  const registrationPage = new RegistrationPage(this.currentPage);
  await registrationPage.register(this.registeredUser);
});

When(
  "タイトル画面に戻って「登録データ表示」を選択する",
  async function (this: E2EWorld) {
    const registrationPage = new RegistrationPage(this.currentPage);
    await registrationPage.returnToTitle();

    const titlePage = new TitlePage(this.currentPage);
    await titlePage.selectDataList();
  },
);

Then(
  "データ表示画面に登録したデータが表示されている",
  async function (this: E2EWorld) {
    const dataListPage = new DataListPage(this.currentPage);
    await dataListPage.expectUserToBeDisplayed(this.registeredUser);
  },
);
