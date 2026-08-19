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

Expected: "/home"
Received: "https://testing.platformforge.dev/home"
Timeout:  5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    4 × locator resolved to <html lang="vi">…</html>
      - unexpected value "https://testing.platformforge.dev/login"
    9 × locator resolved to <html lang="vi">…</html>
      - unexpected value "https://testing.platformforge.dev/home"

```

```yaml
- banner:
  - text: 🛍️ ShopVN
  - link "avatar Xin chào, Le Thi Que Anh":
    - /url: /profile
    - img "avatar"
    - text: Xin chào,
    - strong: Le Thi Que Anh
  - button "⚙️ Quản lý SP"
  - button "👥 Quản lý User"
  - button "📦 Đơn hàng"
  - button "🛒"
  - button "Đăng xuất"
  - button "Switch to English": 🇻🇳
- heading "Mua sắm thả ga 🎉" [level=1]
- paragraph: Hàng ngàn sản phẩm chính hãng, giao hàng toàn quốc
- button "Khám phá ngay"
- main:
  - heading "Sản phẩm nổi bật" [level=2]
  - text: 👕 Mới
  - heading "Áo thun nam" [level=3]
  - paragraph: 199.000đ
  - button "Thêm vào giỏ 🛒"
  - text: 👟 Hot
  - heading "Giày sneaker" [level=3]
  - paragraph: 599.000đ
  - button "Thêm vào giỏ 🛒"
  - text: 👜 Sale
  - heading "Túi xách nữ" [level=3]
  - paragraph: 349.000đ
  - button "Thêm vào giỏ 🛒"
  - text: ⌚ Mới
  - heading "Đồng hồ thời trang" [level=3]
  - paragraph: 899.000đ
  - button "Thêm vào giỏ 🛒"
  - text: 🕶️ Hot
  - heading "Kính mát" [level=3]
  - paragraph: 249.000đ
  - button "Thêm vào giỏ 🛒"
  - text: 👖 Sale
  - heading "Quần jeans" [level=3]
  - paragraph: 459.000đ
  - button "Thêm vào giỏ 🛒"
- contentinfo:
  - paragraph: © 2024 ShopVN. All rights reserved.
```

# Test source

```ts
  1  | import test, { expect } from '@core/fixtures/all.fixture';
  2  | // import { ReportUtils } from '@core/utils/report-utils';
  3  | import * as allure from "allure-js-commons";
  4  | 
  5  | 
  6  | test('Login with valid credentials', async ({ loginPage, basePage }) => {
  7  |     await allure.step('Step 1: Open the login page', async () => {
  8  |         await loginPage.openURL('https://testing.platformforge.dev/login');
  9  |     });
  10 |     await allure.step('Step 2: Enter valid username and password', async () => {
  11 |         await loginPage.doLogin('admin', 'password123');
  12 |     });
  13 |     await allure.step('Step 3: Verify successful login', async () => {
> 14 |         await expect(basePage.page).toHaveURL('/home');
     |                                     ^ Error: expect(page).toHaveURL(expected) failed
  15 |     });
  16 | });
```