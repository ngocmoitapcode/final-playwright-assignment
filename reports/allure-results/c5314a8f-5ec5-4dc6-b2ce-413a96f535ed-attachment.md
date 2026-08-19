# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: login-tests.spec.ts >> Login with valid credentials
- Location: tests\login-tests.spec.ts:6:5

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected: "https://testing.platformforge.dev/home"
Received: "https://testing.platformforge.dev/login"
Timeout:  5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    13 × locator resolved to <html lang="vi">…</html>
       - unexpected value "https://testing.platformforge.dev/login"

```

```yaml
- button "Switch to English": 🇻🇳
- text: 🛍️
- heading "ShopVN" [level=1]
- heading "Đăng nhập" [level=2]
- paragraph: Đăng nhập — ShopVN
- text: Tài khoản
- textbox "Tài khoản": admin
- text: Mật khẩu
- textbox "Mật khẩu": admin123
- alert: ⚠️ Tài khoản hoặc mật khẩu không đúng.
- button "Đăng nhập"
- paragraph:
  - text: "Demo:"
  - strong: admin
  - text: /
  - strong: password123
- paragraph:
  - text: Chưa có tài khoản?
  - link "Đăng ký":
    - /url: /register
```

# Test source

```ts
  1  | import test, { expect } from "@core/fixtures/all.fixture";
  2  | import { ReportUtils } from "@core/utils/report-utils";
  3  | import * as allure from "allure-js-commons";
  4  | import accounts from "../resources/accounts.json";
  5  | 
  6  | test("Login with valid credentials", async ({ page, loginPage }) => {
  7  |     var account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
  8  |   await allure.step("Step 1: Open the login page", async () => {
  9  |     await loginPage.openURL("https://testing.platformforge.dev/login");
  10 |   });
  11 |   await allure.step("Step 2: Enter valid username and password", async () => {
  12 |     await loginPage.doLogin(account.username, account.password);
  13 |   });
  14 |   await allure.step("Step 3: Verify successful login", async () => {
  15 |     await ReportUtils.attachScreenshot("should see home page", page, async () => {
> 16 |       await expect(page).toHaveURL("https://testing.platformforge.dev/home");
     |                          ^ Error: expect(page).toHaveURL(expected) failed
  17 |     });
  18 |   });
  19 | });
  20 | 
```