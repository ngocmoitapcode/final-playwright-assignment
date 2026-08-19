import test, { expect } from '@core/fixtures/all.fixture';
import { CreateProductPayload, ApiClient, OrderItemPayload } from '@api/api.client';
import * as allure from 'allure-js-commons';

const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'password123';
const API_BASE_URL = 'https://testing.platformforge.dev';

test.describe('Checkout flow', () => {
    let apiClient: ApiClient;
    let adminToken = '';
    let createdProductId = '';
    let createdProductName = '';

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

        await allure.step('Setup: Create checkout product via API', async () => {
            createdProductName = `E2E Checkout Product ${Date.now()}`;
            const productPayload: CreateProductPayload = {
                name: createdProductName,
                price: 299000,
                emoji: '🛍️',
                tag: 'E2E',
                category: 'Automation',
                stock: 50
            };

            const createdProduct = await apiClient.createProduct(adminToken, productPayload);
            createdProductId = createdProduct._id ?? createdProduct.id ?? '';

            expect(createdProductId, 'Expected product id from create product API').not.toBe('');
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

        if (createdProductId) {
            await allure.step('Cleanup: Delete created product via API', async () => {
                await apiClient.deleteProduct(adminToken, createdProductId);
            });
        }
    });

    test('TEST 5 - Checkout successfully with valid receiver info and COD payment', async ({ homePage, cartPage, page }) => {
        await allure.step('Step 1: Add product to cart and open cart page', async () => {
            await homePage.addProductToCart(createdProductName);
            await homePage.openCart();
        });

        await allure.step('Step 2: Verify cart page and product quantity', async () => {
            await cartPage.verifyOnCartPage();
            await cartPage.verifyProductQuantity(createdProductName, 1);
        });

        const receiverName = 'Test Receiver';
        const receiverPhone = '0123456789';
        const receiverAddress = 'Test Address, District 1, Ho Chi Minh City';

        await allure.step('Step 3: Fill receiver information', async () => {
            await cartPage.fillReceiverInfo(receiverName, receiverPhone, receiverAddress);
        });

        await allure.step('Step 4: Select COD payment method', async () => {
            await cartPage.selectPaymentMethod('cod');
        });

        await allure.step('Step 5: Submit checkout', async () => {
            await cartPage.submitCheckout();
        });

        await allure.step('Step 6: Verify checkout success', async () => {
            await cartPage.verifyCheckoutSuccess();
        });
    });
});
