import { Page , Locator, expect } from '@playwright/test';

export class BasePage {
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    async openURL(url: string = "" ): Promise<void> {
        await this.page.goto(url);
    }

    async enterText(element: Locator, text: string): Promise<void> {
        await element.clear();
        await element.fill(text);
    }

    async clickElement(element: Locator): Promise<void> {
        await element.click();
    }

    async typeText(element: Locator, text: string, delay: number = 100): Promise<void> {
        await element.pressSequentially(text, { delay });
    }

    async getTextContent(element: Locator): Promise<string> {
        return await element.textContent() || '';
    }

    async hoverOnElement(element: string): Promise<void> {
        return await this.page.hover(element);
    }

    async waitForElementToBeVisible(element: Locator, timeout?: number, message?: string): Promise<void> {
        await expect(element, message).toBeVisible({ timeout });
    }

    async waitForElementToBeHidden(element: Locator, timeout?: number, message?: string): Promise<void> {
        await expect(element, message).toBeHidden({ timeout });
    }

    async waitForElementToBeEnabled(element: Locator, timeout?: number, message?: string): Promise<void> {
        await expect(element, message).toBeEnabled({ timeout });
    }

    async waitForPageLoad(loadState?: 'networkidle' | 'load' | 'domcontentloaded', timeout?: number): Promise<void> {
        return await this.page.waitForLoadState(loadState, { timeout });
    }

    async getText(element: Locator): Promise<string> {
        const text = await element.innerText();
        return text;
    }
}