import { APIRequestContext, expect } from '@playwright/test';

type LoginResponse = {
    token: string;
    user: {
        _id?: string;
        id?: string;
        username: string;
        role?: string;
    };
};

export type CreateProductPayload = {
    name: string;
    price: number;
    emoji: string;
    tag: string;
    category: string;
    stock: number;
};

export type ProductResponse = {
    _id?: string;
    id?: string;
    name: string;
    price: number;
    emoji: string;
    tag: string;
    category: string;
    stock: number;
};

export type OrderItemPayload = {
    productId: string;
    name: string;
    price: number;
    emoji: string;
    quantity: number;
};

export type PlaceOrderPayload = {
    items: OrderItemPayload[];
    recipientName: string;
    recipientPhone: string;
    address: string;
    paymentMethod: 'cash' | 'card';
    paymentIntentId?: string | null;
    totalPrice: number;
};

export type OrderResponse = {
    _id?: string;
    id?: string;
    userId: string;
    items: OrderItemPayload[];
    recipientName: string;
    recipientPhone: string;
    address: string;
    paymentMethod: string;
    totalPrice: number;
    status: string;
};

export type UserProfile = {
    _id?: string;
    id?: string;
    username: string;
    name: string;
    role?: string;
    avatar?: string;
};

export type UpdateProfilePayload = {
    name?: string;
    avatar?: string;
};

export class ApiClient {
    private readonly request: APIRequestContext;
    private readonly baseUrl: string;

    constructor(request: APIRequestContext, baseUrl: string = '') {
        this.request = request;
        this.baseUrl = baseUrl;
    }

    async login(username: string, password: string): Promise<LoginResponse> {
        const response = await this.request.post(this.getUrl('/api/auth/login'), {
            data: { username, password }
        });

        expect(response.ok(), 'Expected API login to succeed').toBeTruthy();
        return await response.json() as LoginResponse;
    }

    async createProduct(token: string, payload: CreateProductPayload): Promise<ProductResponse> {
        const response = await this.request.post(this.getUrl('/api/products'), {
            headers: this.getAuthHeaders(token),
            data: payload
        });

        expect(response.ok(), 'Expected product creation to succeed').toBeTruthy();
        return await response.json() as ProductResponse;
    }

    async clearCart(token: string): Promise<void> {
        const response = await this.request.put(this.getUrl('/api/cart'), {
            headers: this.getAuthHeaders(token),
            data: { items: [] }
        });

        expect(response.ok(), 'Expected cart cleanup to succeed').toBeTruthy();
    }

    async deleteProduct(token: string, productId: string): Promise<void> {
        const response = await this.request.delete(this.getUrl(`/api/products/${productId}`), {
            headers: this.getAuthHeaders(token)
        });

        if (response.status() === 404) {
            return;
        }

        expect(response.ok(), 'Expected product cleanup to succeed').toBeTruthy();
    }

    async getProducts(token: string): Promise<ProductResponse[]> {
        const response = await this.request.get(this.getUrl('/api/products'), {
            headers: this.getAuthHeaders(token)
        });

        expect(response.ok(), 'Expected get products to succeed').toBeTruthy();
        return await response.json() as ProductResponse[];
    }

    async placeOrder(token: string, payload: PlaceOrderPayload): Promise<OrderResponse> {
        const response = await this.request.post(this.getUrl('/api/orders'), {
            headers: this.getAuthHeaders(token),
            data: payload
        });

        expect(response.ok(), 'Expected order placement to succeed').toBeTruthy();
        return await response.json() as OrderResponse;
    }

    async getProfile(token: string): Promise<UserProfile> {
        const response = await this.request.get(this.getUrl('/api/profile'), {
            headers: this.getAuthHeaders(token)
        });

        expect(response.ok(), 'Expected get profile to succeed').toBeTruthy();
        return await response.json() as UserProfile;
    }

    async updateProfile(token: string, payload: UpdateProfilePayload): Promise<UserProfile> {
        const response = await this.request.patch(this.getUrl('/api/profile'), {
            headers: this.getAuthHeaders(token),
            data: payload
        });

        expect(response.ok(), 'Expected profile update to succeed').toBeTruthy();
        return await response.json() as UserProfile;
    }

    private getAuthHeaders(token: string) {
        return {
            Authorization: `Bearer ${token}`
        };
    }

    private getUrl(path: string) {
        if (!this.baseUrl) {
            return path;
        }

        return `${this.baseUrl}${path}`;
    }
}