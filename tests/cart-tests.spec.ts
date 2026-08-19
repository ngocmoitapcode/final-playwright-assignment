import test, { expect } from '@core/fixtures/all.fixture';
import { ApiClient } from '@api/api.client';
import * as allure from 'allure-js-commons';
import * as fs from 'node:fs';
import * as path from 'node:path';
import accounts from "../resources/accounts.json";

const account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
const ADMIN_USERNAME = account.username;
const ADMIN_PASSWORD = account.password;
const API_BASE_URL = 'https://testing.platformforge.dev';
const PRODUCT_JSON_PATH = path.resolve(__dirname, '../resources/product.json');

test.describe('Cart flow', () => {
    let apiClient: ApiClient;
    let adminToken = '';
    let createdProductName: string[] = [];

    test.beforeEach(async ({ request, loginPage, page }) => {
        await allure.step('Setup: Initialize API client', async () => {
            apiClient = new ApiClient(request, API_BASE_URL);
        });

        await allure.step('Setup: Authenticate admin via API', async () => {
            const loginResponse = await apiClient.login(ADMIN_USERNAME, ADMIN_PASSWORD);
            adminToken = loginResponse.token;
        });

        await allure.step('Setup: Clear cart via API', async () => {
            await apiClient.clearCart(adminToken);
        });

        await allure.step('Setup: Sync products from API into resource file', async () => {
            const availableProducts = await apiClient.getProducts(adminToken);
            fs.writeFileSync(PRODUCT_JSON_PATH, JSON.stringify(availableProducts, null, 4));

            const savedProducts = JSON.parse(fs.readFileSync(PRODUCT_JSON_PATH, 'utf-8'));
            expect(savedProducts.length, 'Expected at least two products from API').toBeGreaterThanOrEqual(2);

            createdProductName = [savedProducts[0].name, savedProducts[1].name, savedProducts[2].name];
        });

        await allure.step('Setup: Login through UI and land on home page', async () => {
            await loginPage.openURL();
            await loginPage.doLogin(ADMIN_USERNAME, ADMIN_PASSWORD);
            await expect(page).toHaveURL(/\/home$/);
        });
    });

    test.afterEach(async () => {
        if (!adminToken || !apiClient) {
            return;
        }

        await allure.step('Cleanup: Clear cart via API', async () => {
            await apiClient.clearCart(adminToken);
        });
    });

    test('TEST 2 - Add one product to cart - verify quantity & cart page', async ({ homePage, cartPage }) => {
        await allure.step('Step 1: Add product to cart', async () => {
            await homePage.addProductToCart(createdProductName[0]);
        });
        await allure.step('Step 2: Open cart page', async () => {
            await homePage.openCart();
        });

        await allure.step('Step 3: Verify cart page opens', async () => {
            await cartPage.verifyOnCartPage();
        });

        await allure.step('Step 4: Verify product quantity is 1', async () => {
            await cartPage.verifyProductQuantity(createdProductName[0], 1);
        });
    });

    test('TEST 4.1 - Remove one item from cart', async ({ homePage, cartPage }) => {
        await allure.step('Step 1: Add a product item and open cart', async () => {
            await homePage.addProductToCart(createdProductName[0]);
            await homePage.openCart();
        });

        await allure.step('Step 2: Verify item is in cart with quantity 1', async () => {
            await cartPage.verifyOnCartPage();
            await cartPage.verifyProductQuantity(createdProductName[0], 1);
        });

        await allure.step('Step 3: Remove product from cart', async () => {
            await cartPage.removeProduct(createdProductName[0]);
        });

        await allure.step('Step 4: Verify cart is empty', async () => {
            await cartPage.verifyProductNotInCart(createdProductName[0]);
            await cartPage.verifyCartItemCount(0);
        });
    });

    test('TEST 4.2 - Remove multiple product items', async ({ homePage, cartPage }) => {
        await allure.step('Step 1: Add product three times', async () => {
            await homePage.addProductToCart(createdProductName[0]);
            await homePage.addProductToCart(createdProductName[1]);
            await homePage.addProductToCart(createdProductName[2]);
        });

        await allure.step('Step 2: Verify product items are 3', async () => {
            await homePage.openCart();
            await cartPage.verifyOnCartPage();
            await cartPage.verifyProductQuantity(createdProductName[0], 1);
            await cartPage.verifyProductQuantity(createdProductName[1], 1);
            await cartPage.verifyProductQuantity(createdProductName[2], 1);
            await cartPage.verifyCartItemCount(3);
        });

        await allure.step('Step 3: Verify product items are 2', async () => {
            await cartPage.removeProduct(createdProductName[0]);
            await cartPage.verifyProductNotInCart(createdProductName[0]);
            await cartPage.verifyCartItemCount(2);
        });

        await allure.step('Step 4: Verify product items are 1', async () => {
            await cartPage.removeProduct(createdProductName[1]);
            await cartPage.verifyProductNotInCart(createdProductName[1]);
            await cartPage.verifyCartItemCount(1);
        });

        await allure.step('Step 5: Verify the cart is empty', async () => {
            await cartPage.removeProduct(createdProductName[2]);
            await cartPage.verifyProductNotInCart(createdProductName[2]);
            await cartPage.verifyCartItemCount(0);
        });
    });

    test('TEST 3 - Add the same product twice — quantity increments correctly', async ({ homePage, cartPage }) => {
        await allure.step('Step 1: Add product first time and verify product quantity is 1', async () => {
            await homePage.addProductToCart(createdProductName[0]);
            const badgeCount = await homePage.getCartBadgeCount();
            expect(badgeCount).toBe(1);
        });

        await allure.step('Step 2: Add product second time and verify product quantity is 2', async () => {
            await homePage.addProductToCart(createdProductName[0]);
            const badgeCount = await homePage.getCartBadgeCount();
            expect(badgeCount).toBe(2);
        });

        await allure.step('Step 3: Open cart and verify total quantity of cart is 2', async () => {
            await homePage.openCart();
            await cartPage.verifyOnCartPage();
            await cartPage.verifyCartItemCount(2);
            await cartPage.verifyProductQuantity(createdProductName[0], 2);
        });
    });
});