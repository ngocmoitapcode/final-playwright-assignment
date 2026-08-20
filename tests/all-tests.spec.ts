import test, { expect } from '@core/fixtures/all.fixture';
import { ApiClient, CreateProductPayload } from '@api/api.client';
import { ReportUtils } from '@core/utils/report-utils';
import * as allure from 'allure-js-commons';
import * as fs from 'node:fs';
import * as path from 'node:path';
import accounts from '../resources/accounts.json';

const API_BASE_URL = 'https://testing.platformforge.dev';
const PRODUCT_JSON_PATH = path.resolve(__dirname, '../resources/product.json');

test.describe('Login flow', () => {
    test('Login with valid credentials', async ({ page, loginPage }) => {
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

test.describe('Cart flow', () => {
    const account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
    const ADMIN_USERNAME = account.username;
    const ADMIN_PASSWORD = account.password;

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

test.describe('Checkout flow', () => {
    const account = accounts.find(account => account.role === 'admin') || { username: '', password: '' };
    const ADMIN_USERNAME = account.username;
    const ADMIN_PASSWORD = account.password;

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

test.describe('Profile flow', () => {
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
