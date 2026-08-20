import { expect, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    private readonly cartTitle = this.page.getByRole('heading', { name: /Giỏ hàng của bạn/i });

    async verifyCartPageIsVisible() {
        await expect(this.page).toHaveURL(/\/cart$/);
        await expect(this.cartTitle).toBeVisible();
    }

    async verifyProductQuantity(productName: string, expectedQuantity: number) {
        const productHeading = this.page.getByRole('heading', { name: productName, exact: true });
        await expect(productHeading, `Expected cart row for ${productName} to be visible`).toBeVisible();

        const quantityValue = productHeading.locator('xpath=following::button[normalize-space()="−" or normalize-space()="-"][1]/following-sibling::*[1]');
        await expect(quantityValue).toHaveText(String(expectedQuantity));
    }

    async removeProduct(productName: string) {
        const productHeading = this.page.getByRole('heading', { name: productName, exact: true });
        await expect(productHeading).toBeVisible();

        const removeButton = productHeading.locator('xpath=following::button[normalize-space()="✕"][1]');
        await removeButton.click();
    }

    async decreaseQuantity(productName: string) {
        const productHeading = this.page.getByRole('heading', { name: productName, exact: true });
        await expect(productHeading).toBeVisible();

        const minusButton = productHeading.locator('xpath=following::button[normalize-space()="−" or normalize-space()="-"][1]');
        await minusButton.click();
    }

    async verifyProductNotInCart(productName: string) {
        await expect(this.page.getByRole('heading', { name: productName, exact: true })).toHaveCount(0);
    }

    async verifyCartItemCount(expectedCount: number) {
        await expect(this.cartTitle).toContainText(`(${expectedCount})`);
    }

    async fillReceiverInfo(name: string, phone: string, address: string) {
        // Click checkout button to navigate to checkout form
        const checkoutButton = this.page.getByRole('button', { name: /Thanh toán ngay|Checkout/i });
        await checkoutButton.click();
        await this.page.waitForLoadState('load');

        // Fill receiver information on checkout page using textbox role
        const nameInput = this.page.getByRole('textbox').nth(0);
        const phoneInput = this.page.getByRole('textbox').nth(1);
        const addressInput = this.page.getByRole('textbox').nth(2);

        await this.enterText(nameInput, name);
        await this.enterText(phoneInput, phone);
        await this.enterText(addressInput, address);
    }

    async selectPaymentMethod(method: 'cod' | 'card') {
        if (method === 'cod') {
            await this.page.getByText(/Thanh toán khi nhận hàng|COD/i).click();
        } else {
            await this.page.getByText(/Thanh toán bằng thẻ|Stripe|Card/i).click();
        }
    }

    async submitCheckout() {
        const checkoutButton = this.page.getByRole('button', { name: /Đặt hàng|Place Order|Checkout/i });
        await checkoutButton.click();
    }

    async verifyCheckoutSuccess() {
        await expect(this.page.getByRole('heading', { name: /Đặt hàng thành công|Order placed|Success/i })).toBeVisible();
    }
}