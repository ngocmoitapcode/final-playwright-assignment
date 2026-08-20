import { BasePage } from "@page-objects/base.page";
import { LoginPage } from "@page-objects/login-page.page";
import { CartPage } from "@page-objects/cart-page.page";
import { HomePage } from "@page-objects/home-page.page";
import { ProfilePage } from "@page-objects/profile-page.page";
import { OrdersPage } from "@page-objects/orders-page.page";
import { type test as base } from "@playwright/test";

export type PageFixtures = {
  basePage: BasePage;
  loginPage: LoginPage;
  homePage: HomePage;
  cartPage: CartPage;
  profilePage: ProfilePage;
  ordersPage: OrdersPage;
};

type ExtendParams = Parameters<typeof base.extend<PageFixtures>>;

export const pageFixtures: ExtendParams[0] = {
  basePage: async ({ page }, use) => {
    await use(new BasePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  ordersPage: async ({ page }, use) => {
    await use(new OrdersPage(page));
  },
};

export { expect } from "@playwright/test";
