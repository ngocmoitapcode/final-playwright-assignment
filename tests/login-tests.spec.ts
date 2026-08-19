import test, { expect } from "@core/fixtures/all.fixture";
import { ReportUtils } from "@core/utils/report-utils";
import * as allure from "allure-js-commons";
import accounts from "../resources/accounts.json";

test("Login with valid credentials", async ({ page, loginPage }) => {
    var account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
  await allure.step("Step 1: Open the login page", async () => {
    await loginPage.openURL("");
  });
  await allure.step("Step 2: Enter valid username and password", async () => {
    await loginPage.doLogin(account.username, account.password);
  });
  await allure.step("Step 3: Verify successful login", async () => {
    await ReportUtils.attachScreenshot("should see home page", page, async () => {
      await expect(page).toHaveURL("/home");
    });
  });
});
