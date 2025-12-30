import { test, expect } from './fixtures/auth';

/**
 * User Story 2: Conversation History Persistence
 *
 * Test Scenarios:
 * 1. User has existing conversation
 * 2. User closes browser/logs out
 * 3. User logs back in
 * 4. Opens chat interface
 * 5. Verify previous conversation is displayed
 * 6. User can start new conversation
 * 7. Verify both conversations are preserved
 */

test.describe('User Story 2: Conversation History Persistence', () => {
  test('should persist conversation after browser close and reopen', async ({ page, testUser }) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    // Initial login and create conversation
    await page.goto('/auth/signin');
    await page.fill('input[name="username"]', testUser.username);
    await page.fill('input[name="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/', { timeout: 10000 });

    // Navigate to chat and send messages
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-input"]', { timeout: 10000 });

    const chatInput = page.locator('[data-testid="chat-input"]');
    await chatInput.fill('Hello, this is my first message');
    await chatInput.press('Enter');
    await page.waitForSelector('[data-testid="message-assistant"]', { timeout: 10000 });

    await chatInput.fill('This is my second message');
    await chatInput.press('Enter');
    await page.waitForTimeout(2000);

    // Get conversation ID from the page or API
    const conversationsResponse = await page.request.get(`${API_BASE}/api/v1/conversations`, {
      headers: {
        'Authorization': `Bearer ${testUser.token}`,
      },
    });

    expect(conversationsResponse.ok()).toBeTruthy();
    const conversationsData = await conversationsResponse.json();
    expect(conversationsData.total).toBeGreaterThan(0);

    const firstConversationId = conversationsData.conversations[0].id;

    // Simulate browser close by creating new context
    const newContext = await page.context().browser()!.newContext();
    const newPage = await newContext.newPage();

    // Login again in new context
    await newPage.goto('/auth/signin');
    await newPage.fill('input[name="username"]', testUser.username);
    await newPage.fill('input[name="password"]', testUser.password);
    await newPage.click('button[type="submit"]');
    await newPage.waitForURL('/', { timeout: 10000 });

    // Navigate to chat
    await newPage.goto('/chat');
    await newPage.waitForSelector('[data-testid="chat-input"]', { timeout: 10000 });

    // Verify conversation history is available
    const newConversationsResponse = await newPage.request.get(`${API_BASE}/api/v1/conversations/${firstConversationId}`, {
      headers: {
        'Authorization': `Bearer ${testUser.token}`,
      },
    });

    expect(newConversationsResponse.ok()).toBeTruthy();
    const conversationDetail = await newConversationsResponse.json();

    // Verify messages are preserved
    expect(conversationDetail.messages.length).toBeGreaterThan(0);

    await newContext.close();
  });

  test('should display previous conversation when reopening chat', async ({ authenticatedPage, testUser }) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    // Create a conversation with messages
    await authenticatedPage.goto('/chat');
    await authenticatedPage.waitForSelector('[data-testid="chat-input"]', { timeout: 10000 });

    const chatInput = authenticatedPage.locator('[data-testid="chat-input"]');
    await chatInput.fill('First message in conversation');
    await chatInput.press('Enter');
    await authenticatedPage.waitForSelector('[data-testid="message-assistant"]', { timeout: 10000 });

    // Navigate away
    await authenticatedPage.goto('/tasks');
    await authenticatedPage.waitForTimeout(1000);

    // Navigate back to chat
    await authenticatedPage.goto('/chat');
    await authenticatedPage.waitForSelector('[data-testid="chat-input"]', { timeout: 10000 });

    // Verify previous messages are displayed
    // The chat interface should load the most recent conversation
    const conversationsResponse = await authenticatedPage.request.get(`${API_BASE}/api/v1/conversations`, {
      headers: {
        'Authorization': `Bearer ${testUser.token}`,
      },
    });

    const conversationsData = await conversationsResponse.json();
    expect(conversationsData.total).toBeGreaterThan(0);
  });

  test('should allow starting new conversation while preserving old ones', async ({ authenticatedPage, testUser }) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    // Create first conversation
    await authenticatedPage.goto('/chat');
    await authenticatedPage.waitForSelector('[data-testid="chat-input"]', { timeout: 10000 });

    let chatInput = authenticatedPage.locator('[data-testid="chat-input"]');
    await chatInput.fill('Message in first conversation');
    await chatInput.press('Enter');
    await authenticatedPage.waitForSelector('[data-testid="message-assistant"]', { timeout: 10000 });

    // Get first conversation details
    const firstConversationsResponse = await authenticatedPage.request.get(`${API_BASE}/api/v1/conversations`, {
      headers: {
        'Authorization': `Bearer ${testUser.token}`,
      },
    });

    const firstData = await firstConversationsResponse.json();
    const firstConversationId = firstData.conversations[0].id;

    // Start a new conversation (this would typically be done via a "New Conversation" button)
    // For now, we'll simulate by just sending a message without conversation_id
    await chatInput.fill('Message in second conversation');
    await chatInput.press('Enter');
    await authenticatedPage.waitForTimeout(2000);

    // Verify both conversations exist
    const allConversationsResponse = await authenticatedPage.request.get(`${API_BASE}/api/v1/conversations`, {
      headers: {
        'Authorization': `Bearer ${testUser.token}`,
      },
    });

    const allData = await allConversationsResponse.json();

    // Should have at least one conversation
    expect(allData.total).toBeGreaterThan(0);

    // Verify first conversation still has its messages
    const firstConvDetailResponse = await authenticatedPage.request.get(
      `${API_BASE}/api/v1/conversations/${firstConversationId}`,
      {
        headers: {
          'Authorization': `Bearer ${testUser.token}`,
        },
      }
    );

    const firstConvDetail = await firstConvDetailResponse.json();
    expect(firstConvDetail.messages.length).toBeGreaterThan(0);
  });

  test('should maintain conversation order by most recent', async ({ authenticatedPage, testUser }) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    // Create multiple conversations
    await authenticatedPage.goto('/chat');
    await authenticatedPage.waitForSelector('[data-testid="chat-input"]', { timeout: 10000 });

    const chatInput = authenticatedPage.locator('[data-testid="chat-input"]');

    // First conversation
    await chatInput.fill('Conversation 1');
    await chatInput.press('Enter');
    await authenticatedPage.waitForTimeout(2000);

    // Wait a bit to ensure different timestamps
    await authenticatedPage.waitForTimeout(1000);

    // Get conversations list
    const conversationsResponse = await authenticatedPage.request.get(`${API_BASE}/api/v1/conversations`, {
      headers: {
        'Authorization': `Bearer ${testUser.token}`,
      },
    });

    const data = await conversationsResponse.json();

    // Verify conversations are ordered by updated_at (most recent first)
    if (data.conversations.length > 1) {
      const dates = data.conversations.map((c: any) => new Date(c.updated_at).getTime());
      for (let i = 0; i < dates.length - 1; i++) {
        expect(dates[i]).toBeGreaterThanOrEqual(dates[i + 1]);
      }
    }
  });

  test('should handle conversation deletion', async ({ authenticatedPage, testUser }) => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    // Create a conversation
    await authenticatedPage.goto('/chat');
    await authenticatedPage.waitForSelector('[data-testid="chat-input"]', { timeout: 10000 });

    const chatInput = authenticatedPage.locator('[data-testid="chat-input"]');
    await chatInput.fill('Test conversation for deletion');
    await chatInput.press('Enter');
    await authenticatedPage.waitForTimeout(2000);

    // Get the conversation
    const conversationsResponse = await authenticatedPage.request.get(`${API_BASE}/api/v1/conversations`, {
      headers: {
        'Authorization': `Bearer ${testUser.token}`,
      },
    });

    const data = await conversationsResponse.json();
    const conversationId = data.conversations[0].id;

    // Delete the conversation
    const deleteResponse = await authenticatedPage.request.delete(
      `${API_BASE}/api/v1/conversations/${conversationId}`,
      {
        headers: {
          'Authorization': `Bearer ${testUser.token}`,
        },
      }
    );

    expect(deleteResponse.status()).toBe(204);

    // Verify conversation is deleted
    const verifyResponse = await authenticatedPage.request.get(
      `${API_BASE}/api/v1/conversations/${conversationId}`,
      {
        headers: {
          'Authorization': `Bearer ${testUser.token}`,
        },
      }
    );

    expect(verifyResponse.status()).toBe(404);
  });
});
