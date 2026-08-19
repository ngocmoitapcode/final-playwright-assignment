# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cart-tests.spec.ts >> Cart flow >> TEST 4 - Remove single product from cart
- Location: tests\cart-tests.spec.ts:83:9

# Error details

```
Error: Expected product card for E2E Product 1787145771359 to be visible

expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'E2E Product 1787145771359', exact: true }).locator('xpath=ancestor::div[button[contains(normalize-space(),"Thêm vào giỏ") or contains(normalize-space(),"Đã thêm")]][1]')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expected product card for E2E Product 1787145771359 to be visible with timeout 5000ms
  - waiting for getByRole('heading', { name: 'E2E Product 1787145771359', exact: true }).locator('xpath=ancestor::div[button[contains(normalize-space(),"Thêm vào giỏ") or contains(normalize-space(),"Đã thêm")]][1]')

```

```yaml
- banner:
  - text: 🛍️ ShopVN
  - link "avatar Xin chào, Admin User":
    - /url: /profile
    - img "avatar"
    - text: Xin chào,
    - strong: Admin User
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
  - paragraph: Đang tải sản phẩm...
- contentinfo:
  - paragraph: © 2024 ShopVN. All rights reserved.
```

# Test source

```ts
  1  | import { expect, Page } from '@playwright/test';
  2  | import { BasePage } from './base.page';
  3  | 
  4  | export class HomePage extends BasePage {
  5  |     constructor(page: Page) {
  6  |         super(page);
  7  |     }
  8  | 
  9  |     private readonly cartButton = this.page.getByRole('button', { name: /^🛒/ });
  10 | 
  11 |     async addProductToCart(productName: string) {
  12 |         const card = this.page
  13 |             .getByRole('heading', { name: productName, exact: true })
  14 |             .locator('xpath=ancestor::div[button[contains(normalize-space(),"Thêm vào giỏ") or contains(normalize-space(),"Đã thêm")]][1]');
  15 | 
> 16 |         await expect(card, `Expected product card for ${productName} to be visible`).toBeVisible();
     |                                                                                      ^ Error: Expected product card for E2E Product 1787145771359 to be visible
  17 |         await card.getByRole('button', { name: /Thêm vào giỏ|Đã thêm/ }).click();
  18 |     }
  19 | 
  20 |     async openCart() {
  21 |         await this.cartButton.click();
  22 |     }
  23 | 
  24 |     async getCartBadgeCount(): Promise<number> {
  25 |         const badgeText = await this.cartButton.locator('xpath=.//*[contains(text(), "1") or contains(text(), "2") or contains(text(), "3") or contains(text(), "4") or contains(text(), "5") or contains(text(), "6") or contains(text(), "7") or contains(text(), "8") or contains(text(), "9")]').first().textContent();
  26 |         return badgeText ? parseInt(badgeText.trim(), 10) : 0;
  27 |     }
  28 | }
```