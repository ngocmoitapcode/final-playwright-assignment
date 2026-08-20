import { expect, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class OrdersPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    private readonly ordersTitle = this.page.getByRole('heading', { name: /Lịch sử mua hàng/i });
    private readonly searchInput = this.page.getByTestId('orders-search-input');
    private readonly searchButton = this.page.getByRole('button', { name: '🔍' });
    private readonly orderCards = this.page.getByTestId('order-card');

    async navigateToOrders(): Promise<void> {
        await this.page.goto('/orders');
    }

    async verifyOnOrdersPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/orders$/);
        await expect(this.ordersTitle).toBeVisible();
    }

    async searchOrders(keyword: string): Promise<void> {
        await this.enterText(this.searchInput, keyword);
        await this.searchButton.click();
    }

    async verifyOrderDetails(productName: string, recipientName: string, recipientAddress: string, paymentLabel: string, totalPriceText: string): Promise<void> {
        const card = this.orderCards.filter({ hasText: recipientName }).first();
        await expect(card, `Expected order card for recipient ${recipientName} to be visible`).toBeVisible();
        await expect(card.locator('.order-item-name')).toContainText(productName);
        await expect(card.locator('.order-recipient')).toContainText(recipientAddress);
        await expect(card.locator('.order-payment')).toHaveText(paymentLabel);
        await expect(card.locator('.order-total')).toHaveText(totalPriceText);
    }
}
