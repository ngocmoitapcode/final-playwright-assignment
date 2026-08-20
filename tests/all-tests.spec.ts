import test, { expect } from '@core/fixtures/all.fixture';
import { ApiClient, PlaceOrderPayload } from '@api/api.client';
import { ReportUtils } from '@core/utils/report-utils';
import * as allure from 'allure-js-commons';
import * as fs from 'node:fs';
import * as path from 'node:path';
import accounts from '../resources/accounts.json';
import receiver from '../resources/receiver.json';
import products from '../resources/product.json';

const API_BASE_URL = 'https://testing.platformforge.dev';
const PRODUCT_JSON_PATH = path.resolve(__dirname, '../resources/product.json');

test.describe('Test cases for Login page', () => {
    test('TEST 0: Login with valid credentials', async ({ page, loginPage }) => {
        const account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
        await allure.step('Step 1: Open the login page', async () => {
            await loginPage.openURL('');
        });
        await allure.step('Step 2: Enter valid username and password', async () => {
            await loginPage.doLogin(account.username, account.password);
        });
        await allure.step('Step 3: Verify successful login', async () => {
            await ReportUtils.attachScreenshot('should see home page', page, async () => {
                await expect(page).toHaveURL('/home');
            });
        });
    });

    test('TEST 1: Login fails when username and password are both blank', async ({ page, loginPage }) => {
        await allure.step('Step 1: Open the login page', async () => {
            await loginPage.openURL('');
        });
        await allure.step('Step 2: Submit login with blank username and password', async () => {
            await loginPage.doLogin('', '');
        });
        await allure.step('Step 3: Verify login is not successful', async () => {
            await ReportUtils.attachScreenshot('should stay on login page', page, async () => {
                await expect(page).not.toHaveURL('/home');
            });
        });
    });
});

test.describe('Test cases for Cart page', () => {
    const account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
    const ADMIN_USERNAME = account.username;
    const ADMIN_PASSWORD = account.password;

    let apiClient: ApiClient;
    let adminToken = '';
    let selectedProductName: string[] = [];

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

            selectedProductName = [savedProducts[0].name, savedProducts[1].name, savedProducts[2].name];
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
            await homePage.addProductToCart(selectedProductName[0]);
        });
        await allure.step('Step 2: Open cart page', async () => {
            await homePage.openCart();
        });

        await allure.step('Step 3: Verify cart page opens', async () => {
            await cartPage.verifyCartPageIsVisible();
        });

        await allure.step('Step 4: Verify product quantity is 1', async () => {
            await cartPage.verifyProductQuantity(selectedProductName[0], 1);
        });
    });

    test('TEST 4.1 - Remove one item from cart', async ({ homePage, cartPage }) => {
        await allure.step('Step 1: Add a product item and open cart', async () => {
            await homePage.addProductToCart(selectedProductName[0]);
            await homePage.openCart();
        });

        await allure.step('Step 2: Verify item is in cart with quantity 1', async () => {
            await cartPage.verifyCartPageIsVisible();
            await cartPage.verifyProductQuantity(selectedProductName[0], 1);
        });

        await allure.step('Step 3: Remove product from cart', async () => {
            await cartPage.removeProduct(selectedProductName[0]);
        });

        await allure.step('Step 4: Verify cart is empty', async () => {
            await cartPage.verifyProductNotInCart(selectedProductName[0]);
            await cartPage.verifyCartItemCount(0);
        });
    });

    test('TEST 4.2 - Remove multiple product items', async ({ homePage, cartPage }) => {
        await allure.step('Step 1: Add product three times', async () => {
            await homePage.addProductToCart(selectedProductName[0]);
            await homePage.addProductToCart(selectedProductName[1]);
            await homePage.addProductToCart(selectedProductName[2]);
        });

        await allure.step('Step 2: Verify product items are 3', async () => {
            await homePage.openCart();
            await cartPage.verifyCartPageIsVisible();
            await cartPage.verifyProductQuantity(selectedProductName[0], 1);
            await cartPage.verifyProductQuantity(selectedProductName[1], 1);
            await cartPage.verifyProductQuantity(selectedProductName[2], 1);
            await cartPage.verifyCartItemCount(3);
        });

        await allure.step('Step 3: Verify product items are 2', async () => {
            await cartPage.removeProduct(selectedProductName[0]);
            await cartPage.verifyProductNotInCart(selectedProductName[0]);
            await cartPage.verifyCartItemCount(2);
        });

        await allure.step('Step 4: Verify product items are 1', async () => {
            await cartPage.removeProduct(selectedProductName[1]);
            await cartPage.verifyProductNotInCart(selectedProductName[1]);
            await cartPage.verifyCartItemCount(1);
        });

        await allure.step('Step 5: Verify the cart is empty', async () => {
            await cartPage.removeProduct(selectedProductName[2]);
            await cartPage.verifyProductNotInCart(selectedProductName[2]);
            await cartPage.verifyCartItemCount(0);
        });
    });

    test('TEST 3 - Add the same product twice — quantity increments correctly', async ({ homePage, cartPage }) => {
        await allure.step('Step 1: Add product first time and verify product quantity is 1', async () => {
            await homePage.addProductToCart(selectedProductName[0]);
            const badgeCount = await homePage.getCartBadgeQuantity();
            expect(badgeCount).toBe(1);
        });

        await allure.step('Step 2: Add product second time and verify product quantity is 2', async () => {
            await homePage.addProductToCart(selectedProductName[0]);
            const badgeCount = await homePage.getCartBadgeQuantity();
            expect(badgeCount).toBe(2);
        });

        await allure.step('Step 3: Open cart and verify total quantity of cart is 2', async () => {
            await homePage.openCart();
            await cartPage.verifyCartPageIsVisible();
            await cartPage.verifyCartItemCount(2);
            await cartPage.verifyProductQuantity(selectedProductName[0], 2);
        });
    });
});

test.describe('Test cases for Checkout page', () => {
    const account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
    const ADMIN_USERNAME = account.username;
    const ADMIN_PASSWORD = account.password;

    let apiClient: ApiClient;
    let adminToken = '';
    const selectedProductName = products[0].name;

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

    test('TEST 5 - Checkout successfully with valid receiver info and COD payment', async ({ homePage, cartPage, page }) => {
        await allure.step('Step 1: Add product to cart and open cart page', async () => {
            await homePage.addProductToCart(selectedProductName);
            await homePage.openCart();
        });

        await allure.step('Step 2: Verify cart page and product quantity', async () => {
            await cartPage.verifyCartPageIsVisible();
            await cartPage.verifyProductQuantity(selectedProductName, 1);
        });

        await allure.step('Step 3: Fill receiver information', async () => {
            await cartPage.fillReceiverInfo(receiver.name, receiver.phone, receiver.address);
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

test.describe('Test cases for Profile page', () => {
    const account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
    const ADMIN_USERNAME = account.username;
    const ADMIN_PASSWORD = account.password;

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
        const newFullName = "New Full Name " + Date.now();

        await allure.step('Step 1: Update full name', async () => {
            await profilePage.updateFullName(newFullName);
            await profilePage.saveChanges();
        });

        await allure.step('Step 2: Wait for profile save successfully', async () => {
            await new Promise(resolve => setTimeout(resolve, 500));
        });

        await allure.step('Step 3: Verify updated full name successfully', async () => {
            const currentName = await profilePage.getFullName();
            expect(currentName).toBe(newFullName);
        });

        await allure.step('Step 4: Verify updated full name via API', async () => {
            const updatedProfile = await apiClient.getProfile(adminToken);
            expect(updatedProfile.name).toBe(newFullName);
        });
    });
});

test.describe('Test cases for Orders page', () => {
    const account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
    const ADMIN_USERNAME = account.username;
    const ADMIN_PASSWORD = account.password;

    let apiClient: ApiClient;
    let adminToken = '';

    test.beforeEach(async ({ request }) => {
        await allure.step('Setup: Initialize API client', async () => {
            apiClient = new ApiClient(request, API_BASE_URL);
        });

        await allure.step('Setup: Authenticate admin via API', async () => {
            const loginResponse = await apiClient.login(ADMIN_USERNAME, ADMIN_PASSWORD);
            adminToken = loginResponse.token;
        });
    });

    test('TEST 7: Advanced — Verify Orders page (seed the order via API)', async ({ page, loginPage, ordersPage }) => {
        const product = products[0];
        const quantity = 1;
        const recipientName = `${receiver.name} ${Date.now()}`;
        const totalPrice = product.price * quantity;
        const paymentLabel = 'Tiền mặt (COD)';
        const totalPriceText = `${totalPrice.toLocaleString('vi-VN')}đ`;

        await allure.step('Step 1: Seed an order via API', async () => {
            const payload: PlaceOrderPayload = {
                items: [{ productId: product._id ?? product.id, name: product.name, price: product.price, emoji: product.emoji, quantity }],
                recipientName,
                recipientPhone: receiver.phone,
                address: receiver.address,
                paymentMethod: 'cash',
                paymentIntentId: null,
                totalPrice
            };
            await apiClient.placeOrder(adminToken, payload);
        });

        await allure.step('Step 2: Login and navigate to Home page', async () => {
            await loginPage.openURL();
            await loginPage.doLogin(ADMIN_USERNAME, ADMIN_PASSWORD);
            await expect(page).toHaveURL(/\/home$/);
        });

        await allure.step('Step 3: Navigate to Orders page', async () => {
            await ordersPage.navigateToOrders();
            await ordersPage.verifyOnOrdersPage();
        });

        await allure.step('Step 4: Search for the seeded order', async () => {
            await ordersPage.searchOrders(recipientName);
        });

        await allure.step('Step 5: Verify the seeded order is displayed with correct details', async () => {
            await ordersPage.verifyOrderDetails(product.name, recipientName, receiver.address, paymentLabel, totalPriceText);
        });
    });
});
