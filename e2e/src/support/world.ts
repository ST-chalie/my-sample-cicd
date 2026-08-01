import {
  setWorldConstructor,
  World,
  type IWorldOptions,
} from "@cucumber/cucumber";
import type { Browser, BrowserContext, Page } from "@playwright/test";

import type { UserInput } from "../model/user-input.js";

export class E2EWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  testUser?: UserInput;

  constructor(options: IWorldOptions) {
    super(options);
  }

  get currentPage(): Page {
    if (!this.page) {
      throw new Error("Playwright page has not been initialized");
    }
    return this.page;
  }

  get registeredUser(): UserInput {
    if (!this.testUser) {
      throw new Error("Scenario user has not been registered");
    }
    return this.testUser;
  }
}

setWorldConstructor(E2EWorld);
