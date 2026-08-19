import { expect, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProfilePage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    private readonly profileTitle = this.page.getByRole('heading', { name: /Hồ sơ cá nhân|Profile/i });

    async navigateToProfile() {
        await this.page.goto('/profile');
    }

    async verifyOnProfilePage() {
        await expect(this.page).toHaveURL(/\/profile$/);
        await expect(this.profileTitle).toBeVisible();
    }

    async updateFullName(newName: string) {
        const fullNameInput = this.page.getByRole('textbox').nth(1);
        await this.enterText(fullNameInput, newName);
    }

    async getFullName(): Promise<string> {
        const fullNameInput = this.page.getByRole('textbox').nth(1);
        const value = await fullNameInput.inputValue();
        return value || '';
    }

    async saveChanges() {
        const saveButton = this.page.getByRole('button', { name: /Lưu thay đổi|Save/i });
        await saveButton.click();
    }

    async verifyFullNameUpdated(expectedName: string) {
        const fullNameInput = this.page.getByRole('textbox').nth(1);
        await expect(fullNameInput).toHaveValue(expectedName);
    }
}
