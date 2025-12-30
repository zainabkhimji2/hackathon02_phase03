import { test as base, Page } from '@playwright/test';

/**
 * Authentication fixtures for E2E tests
 * Provides authenticated user sessions
 */

export interface AuthFixtures {
  authenticatedPage: Page;
  testUser: {
    email: string;
    username: string;
    password: string;
    token?: string;
  };
}

export const test = base.extend<AuthFixtures>({
  testUser: async ({}, use) => {
    // Create unique test user for each test
    const timestamp = Date.now();
    const user = {
      email: `test${timestamp}@example.com`,
      username: `testuser${timestamp}`,
      password: 'TestPassword123!',
    };
    await use(user);
  },

  authenticatedPage: async ({ page, testUser }, use) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    // Register user
    const registerResponse = await page.request.post(`${API_BASE}/api/v1/auth/register`, {
      data: {
        email: testUser.email,
        username: testUser.username,
        password: testUser.password,
      },
    });

    if (!registerResponse.ok()) {
      throw new Error(`Registration failed: ${registerResponse.status()}`);
    }

    // Login to get token
    const loginResponse = await page.request.post(`${API_BASE}/api/v1/auth/login`, {
      data: {
        username: testUser.username,
        password: testUser.password,
      },
    });

    if (!loginResponse.ok()) {
      throw new Error(`Login failed: ${loginResponse.status()}`);
    }

    const loginData = await loginResponse.json();
    testUser.token = loginData.access_token;

    // Set authentication cookie/token in browser
    await page.goto('/auth/signin');
    await page.fill('input[name="username"]', testUser.username);
    await page.fill('input[name="password"]', testUser.password);
    await page.click('button[type="submit"]');

    // Wait for redirect after login
    await page.waitForURL('/', { timeout: 10000 });

    await use(page);
  },
});

export { expect } from '@playwright/test';
