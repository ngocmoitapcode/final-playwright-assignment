import { expect, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    private readonly cartButton = this.page.getByRole('button', { name: /^🛒/ });

    async addProductToCart(productName: string) {
        const card = this.page
            .getByRole('heading', { name: productName, exact: true })
            .locator('xpath=ancestor::div[button[contains(normalize-space(),"Thêm vào giỏ") or contains(normalize-space(),"Đã thêm")]][1]');

        await expect(card, `Expected product card for ${productName} to be visible`).toBeVisible();
        await card.getByRole('button', { name: /Thêm vào giỏ|Đã thêm/ }).click();
    }

    async openCart() {
        await this.cartButton.click();
    }

    async getCartBadgeQuantity(): Promise<number> {
        const badgeText = await this.cartButton.locator('xpath=.//*[contains(text(), "1") or contains(text(), "2") or contains(text(), "3") or contains(text(), "4") or contains(text(), "5") or contains(text(), "6") or contains(text(), "7") or contains(text(), "8") or contains(text(), "9")]').first().textContent();
        return badgeText ? parseInt(badgeText.trim(), 10) : 0;
    }
}