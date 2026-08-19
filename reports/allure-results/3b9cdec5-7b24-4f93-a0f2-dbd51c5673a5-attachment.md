# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cart-tests.spec.ts >> Cart flow >> TEST 2 - Add one product to cart and verify quantity on cart page
- Location: tests\cart-tests.spec.ts:69:9

# Error details

```
Test timeout of 30000ms exceeded while running "beforeEach" hook.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByTestId('login-submit')
    - locator resolved to <button type="submit" class="login-btn" data-testid="login-submit">Đăng nhập</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - button "Switch to English" [ref=e6] [cursor=pointer]: 🇻🇳
  - generic [ref=e7]:
    - generic [ref=e8]: 🛍️
    - heading "ShopVN" [level=1] [ref=e9]
  - heading "Đăng nhập" [level=2] [ref=e10]
  - paragraph [ref=e11]: Đăng nhập — ShopVN
  - generic [ref=e12]:
    - generic [ref=e13]:
      - generic [ref=e14]: Tài khoản
      - textbox "Tài khoản" [ref=e15]: admin
    - generic [ref=e16]:
      - generic [ref=e17]: Mật khẩu
      - textbox "Mật khẩu" [active] [ref=e18]: password123
    - button "Đăng nhập" [ref=e19] [cursor=pointer]
  - paragraph [ref=e20]:
    - text: "Demo:"
    - strong [ref=e21]: admin
    - text: /
    - strong [ref=e22]: password123
  - paragraph [ref=e23]:
    - text: Chưa có tài khoản?
    - link "Đăng ký" [ref=e24] [cursor=pointer]:
      - /url: /register
```

# Test source

```ts
  1  | import { Page , Locator, expect } from '@playwright/test';
  2  | 
  3  | export class BasePage {
  4  |     readonly page: Page;
  5  | 
  6  |     constructor(page: Page) {
  7  |         this.page = page;
  8  |     }
  9  | 
  10 |     async openURL(url: string = "" ): Promise<void> {
  11 |         await this.page.goto(url);
  12 |     }
  13 | 
  14 |     async enterText(element: Locator, text: string): Promise<void> {
  15 |         await element.clear();
  16 |         await element.fill(text);
  17 |     }
  18 | 
  19 |     async clickElement(element: Locator): Promise<void> {
> 20 |         await element.click();
     |                       ^ Error: locator.click: Test timeout of 30000ms exceeded.
  21 |     }
  22 | 
  23 |     async typeText(element: Locator, text: string, delay: number = 100): Promise<void> {
  24 |         await element.pressSequentially(text, { delay });
  25 |     }
  26 | 
  27 |     async getTextContent(element: Locator): Promise<string> {
  28 |         return await element.textContent() || '';
  29 |     }
  30 | 
  31 |     async hoverOnElement(element: string): Promise<void> {
  32 |         return await this.page.hover(element);
  33 |     }
  34 | 
  35 |     async waitForElementToBeVisible(element: Locator, timeout?: number, message?: string): Promise<void> {
  36 |         await expect(element, message).toBeVisible({ timeout });
  37 |     }
  38 | 
  39 |     async waitForElementToBeHidden(element: Locator, timeout?: number, message?: string): Promise<void> {
  40 |         await expect(element, message).toBeHidden({ timeout });
  41 |     }
  42 | 
  43 |     async waitForElementToBeEnabled(element: Locator, timeout?: number, message?: string): Promise<void> {
  44 |         await expect(element, message).toBeEnabled({ timeout });
  45 |     }
  46 | 
  47 |     async waitForPageLoad(loadState?: 'networkidle' | 'load' | 'domcontentloaded', timeout?: number): Promise<void> {
  48 |         return await this.page.waitForLoadState(loadState, { timeout });
  49 |     }
  50 | 
  51 |     async getText(element: Locator): Promise<string> {
  52 |         const text = await element.innerText();
  53 |         return text;
  54 |     }
  55 | }
```