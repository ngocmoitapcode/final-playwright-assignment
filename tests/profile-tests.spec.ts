import test, { expect } from '@core/fixtures/all.fixture';
import { ApiClient } from '@api/api.client';
import * as allure from 'allure-js-commons';

const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'password123';
const API_BASE_URL = 'https://testing.platformforge.dev';

test.describe('Profile flow', () => {
    let apiClient: ApiClient;
    let adminToken = '';
    let originalFullName = '';

    test.beforeEach(async ({ request, loginPage, page, profilePage }) => {
        await allure.step('Setup: Initialize API client', async () => {
            apiClient = new ApiClient(request, API_BASE_URL);
        });

        await allure.step('Setup: Authenticate admin via API', async () => {
            const loginResponse = await apiClient.login(ADMIN_USERNAME, ADMIN_PASSWORD);
            adminToken = loginResponse.token;
        });

        await allure.step('Setup: Read current full name via API', async () => {
            const profile = await apiClient.getProfile(adminToken);
            originalFullName = profile.name;
        });

        await allure.step('Setup: Login through UI and land on home page', async () => {
            await loginPage.openURL();
            await loginPage.doLogin(ADMIN_USERNAME, ADMIN_PASSWORD);
            await expect(page).toHaveURL(/\/home$/);
        });

        await allure.step('Setup: Navigate to profile page', async () => {
            await profilePage.navigateToProfile();
            await profilePage.verifyOnProfilePage();
        });
    });

    test.afterEach(async () => {
        if (!adminToken || !apiClient || !originalFullName) {
            return;
        }

        await allure.step('Cleanup: Restore original full name via API', async () => {
            await apiClient.updateProfile(adminToken, {
                name: originalFullName
            });
        });
    });

    test('TEST 6 - Update full name and verify via API cleanup', async ({ profilePage }) => {
        const newFullName = `E2E Test User ${Date.now()}`;

        await allure.step('Step 1: Update full name and save changes in UI', async () => {
            await profilePage.updateFullName(newFullName);
            await profilePage.saveChanges();
        });

        await allure.step('Step 2: Wait for profile save to settle', async () => {
            await new Promise(resolve => setTimeout(resolve, 500));
        });

        await allure.step('Step 3: Verify updated full name in UI', async () => {
            const currentName = await profilePage.getFullName();
            expect(currentName).toBe(newFullName);
        });

        await allure.step('Step 4: Verify updated full name via API', async () => {
            const updatedProfile = await apiClient.getProfile(adminToken);
            expect(updatedProfile.name).toBe(newFullName);
        });
    });
});
