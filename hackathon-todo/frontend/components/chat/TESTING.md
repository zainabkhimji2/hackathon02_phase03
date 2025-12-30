# Chat Interface Testing Guide

This guide provides comprehensive testing procedures for the AI chatbot interface.

## Prerequisites

- Backend API running on `http://localhost:8000`
- Frontend development server running on `http://localhost:3000`
- Valid user account for authentication
- JWT token functionality working

---

## Manual Testing Checklist

### 1. Authentication & Access Control

#### Test 1.1: Protected Route
**Steps:**
1. Clear browser localStorage
2. Navigate to `/chat`
3. **Expected:** Redirect to `/auth/signin?redirect=/chat`

#### Test 1.2: Authenticated Access
**Steps:**
1. Sign in with valid credentials
2. Navigate to `/chat`
3. **Expected:** Chat interface loads successfully

---

### 2. Navigation Integration

#### Test 2.1: Header Navigation
**Steps:**
1. Click "Chat" link in header
2. **Expected:** Navigate to `/chat` page
3. **Expected:** "Chat" link shows active state (highlighted)

#### Test 2.2: Sidebar Navigation
**Steps:**
1. Open sidebar
2. Click "AI Chat" menu item
3. **Expected:** Navigate to `/chat` page
4. **Expected:** "AI Chat" shows active state (blue highlight)

#### Test 2.3: Breadcrumb Navigation
**Steps:**
1. On chat page, click "Back to Dashboard" link
2. **Expected:** Navigate to home page `/`

---

### 3. Message Input Component

#### Test 3.1: Basic Message Input
**Steps:**
1. Type a message in the input field
2. **Expected:** Text appears in textarea
3. **Expected:** Send button becomes enabled (blue color)

#### Test 3.2: Send Message - Button Click
**Steps:**
1. Type "Hello"
2. Click send button
3. **Expected:** Message appears immediately in chat
4. **Expected:** Input field clears
5. **Expected:** Loading indicator appears
6. **Expected:** AI response appears after processing

#### Test 3.3: Send Message - Enter Key
**Steps:**
1. Type "Show my tasks"
2. Press Enter key
3. **Expected:** Message sends (same as button click)

#### Test 3.4: New Line - Shift+Enter
**Steps:**
1. Type "Line 1"
2. Press Shift+Enter
3. Type "Line 2"
4. **Expected:** Two lines of text in input
5. Press Enter
6. **Expected:** Message sends with line break preserved

#### Test 3.5: Auto-resize Textarea
**Steps:**
1. Type multiple lines of text (press Shift+Enter several times)
2. **Expected:** Textarea height increases automatically
3. **Expected:** Maximum height limit (150px) enforced
4. **Expected:** Scrollbar appears if content exceeds max height

#### Test 3.6: Character Limit
**Steps:**
1. Type 800 characters
2. **Expected:** Character counter appears showing "800/1000"
3. Type 200 more characters
4. **Expected:** Cannot type more than 1000 characters
5. **Expected:** Counter shows "1000/1000"

#### Test 3.7: Disabled State
**Steps:**
1. Send a message
2. While AI is processing:
   - **Expected:** Input field disabled (grayed out)
   - **Expected:** Send button shows loading spinner
   - **Expected:** Cannot type new message
3. After response:
   - **Expected:** Input re-enabled
   - **Expected:** Can type new message

---

### 4. Message List Component

#### Test 4.1: Empty State
**Steps:**
1. Start new conversation (no messages)
2. **Expected:** Empty state displays:
   - Bot icon
   - "Start a conversation" message
   - Example commands

#### Test 4.2: User Message Display
**Steps:**
1. Send a message
2. **Expected:** Message appears on right side
3. **Expected:** Blue background
4. **Expected:** User icon (blue circle)
5. **Expected:** Timestamp shows "Just now"

#### Test 4.3: Assistant Message Display
**Steps:**
1. Wait for AI response
2. **Expected:** Message appears on left side
3. **Expected:** Gray background
4. **Expected:** Bot icon (purple circle)
5. **Expected:** Timestamp shows relative time

#### Test 4.4: Auto-scroll
**Steps:**
1. Send 10+ messages to fill screen
2. **Expected:** Chat auto-scrolls to bottom
3. Scroll up manually
4. Send new message
5. **Expected:** Auto-scrolls to new message

#### Test 4.5: Message Animations
**Steps:**
1. Send a message
2. **Expected:** Message fades in with slide up animation
3. **Expected:** Smooth, no jank

#### Test 4.6: Loading Indicator
**Steps:**
1. Send a message
2. While waiting for response:
   - **Expected:** Loading dots/spinner appears on left side
   - **Expected:** Bot icon visible
   - **Expected:** Gray background

#### Test 4.7: Long Message Handling
**Steps:**
1. Send a very long message (500+ characters)
2. **Expected:** Message wraps properly
3. **Expected:** No horizontal overflow
4. **Expected:** Max width maintained (75%)

#### Test 4.8: Timestamp Formatting
**Steps:**
1. Send message
2. **Expected:** Shows "Just now"
3. Wait 5 minutes
4. Refresh page
5. **Expected:** Shows "5m ago"
6. Wait 2 hours
7. **Expected:** Shows "2h ago"
8. Wait 2 days
9. **Expected:** Shows date (e.g., "Dec 24, 3:45 PM")

---

### 5. Conversation Management

#### Test 5.1: Auto-create Conversation
**Steps:**
1. Navigate to `/chat` (no existing conversations)
2. Send first message
3. **Expected:** New conversation created automatically
4. **Expected:** Conversation appears in sidebar
5. **Expected:** Conversation auto-selected

#### Test 5.2: Conversation List Display
**Steps:**
1. Create 3 conversations
2. Check sidebar
3. **Expected:** All 3 conversations listed
4. **Expected:** Most recent at top
5. **Expected:** Each shows title and date

#### Test 5.3: Switch Conversations
**Steps:**
1. Create 2 conversations with different messages
2. Click conversation 1 in sidebar
3. **Expected:** Messages for conversation 1 display
4. Click conversation 2
5. **Expected:** Messages for conversation 2 display
6. **Expected:** Smooth transition

#### Test 5.4: Active Conversation Highlight
**Steps:**
1. Select a conversation
2. **Expected:** Selected conversation has blue highlight
3. **Expected:** Other conversations have no highlight

#### Test 5.5: Delete Conversation
**Steps:**
1. Hover over conversation in sidebar
2. **Expected:** Delete button (trash icon) appears
3. Click delete button
4. **Expected:** Confirmation dialog appears
5. Click "Cancel"
6. **Expected:** Conversation not deleted
7. Click delete again, then "OK"
8. **Expected:** Conversation removed from list
9. **Expected:** Messages cleared if was active conversation

#### Test 5.6: New Conversation Button
**Steps:**
1. Click "+" button in sidebar header
2. **Expected:** Current conversation deselected
3. **Expected:** Message list shows empty state
4. Send a message
5. **Expected:** New conversation created

---

### 6. Error Handling

#### Test 6.1: Network Error
**Steps:**
1. Disconnect from internet
2. Send a message
3. **Expected:** Error banner appears at top
4. **Expected:** Error message: "Network error..."
5. **Expected:** Optimistic message removed
6. Reconnect internet
7. Click "Dismiss" on error
8. **Expected:** Error banner disappears

#### Test 6.2: API Error (500)
**Steps:**
1. Trigger server error (if possible)
2. **Expected:** Error banner shows
3. **Expected:** User-friendly error message
4. **Expected:** Can dismiss error

#### Test 6.3: Service Unavailable (503)
**Steps:**
1. Stop backend API
2. Send a message
3. **Expected:** Error message: "AI service is temporarily unavailable"
4. **Expected:** Suggests using traditional UI

#### Test 6.4: Authentication Error (401)
**Steps:**
1. Clear JWT token from localStorage
2. Send a message
3. **Expected:** Redirect to signin page

---

### 7. Integration with Tasks

#### Test 7.1: Task Creation via Chat
**Steps:**
1. Send: "Add buy groceries to my list"
2. **Expected:** AI confirms task created
3. Navigate to `/tasks`
4. **Expected:** New task "buy groceries" appears in list

#### Test 7.2: Task List via Chat
**Steps:**
1. Send: "Show my pending tasks"
2. **Expected:** AI lists all pending tasks
3. Compare with `/tasks` page
4. **Expected:** Task lists match

#### Test 7.3: Task Completion via Chat
**Steps:**
1. Send: "Mark task 3 as done"
2. **Expected:** AI confirms completion
3. Navigate to `/tasks`
4. **Expected:** Task 3 shows as completed

#### Test 7.4: Cache Synchronization
**Steps:**
1. Create task via chat
2. Navigate to `/tasks`
3. **Expected:** New task appears immediately (no refresh needed)
4. Create task via traditional UI
5. Navigate to `/chat`
6. Send: "Show my tasks"
7. **Expected:** AI shows newly created task

---

### 8. Responsive Design

#### Test 8.1: Desktop View (1920x1080)
**Steps:**
1. Resize browser to desktop size
2. **Expected:** Sidebar always visible (80px width)
3. **Expected:** Chat area uses remaining space
4. **Expected:** Messages properly aligned
5. **Expected:** No horizontal scroll

#### Test 8.2: Tablet View (768x1024)
**Steps:**
1. Resize browser to tablet size
2. **Expected:** Layout remains functional
3. **Expected:** Sidebar responsive
4. **Expected:** Messages readable

#### Test 8.3: Mobile View (375x667)
**Steps:**
1. Resize browser to mobile size
2. **Expected:** Sidebar hidden by default
3. **Expected:** Chat area full width
4. **Expected:** Messages stack properly
5. **Expected:** Helper text visible at bottom
6. **Expected:** Input field properly sized

---

### 9. Dark Mode

#### Test 9.1: Dark Mode Toggle
**Steps:**
1. Enable dark mode
2. **Expected:** Background changes to dark gray
3. **Expected:** Text color changes to white/light gray
4. **Expected:** Message bubbles use dark colors
5. **Expected:** Proper contrast maintained
6. **Expected:** Icons visible

#### Test 9.2: Dark Mode Persistence
**Steps:**
1. Enable dark mode
2. Refresh page
3. **Expected:** Dark mode remains active

---

### 10. Accessibility

#### Test 10.1: Keyboard Navigation
**Steps:**
1. Tab through elements
2. **Expected:** Focus visible on all interactive elements
3. **Expected:** Proper tab order
4. Press Enter on send button
5. **Expected:** Message sends

#### Test 10.2: ARIA Labels
**Steps:**
1. Use screen reader
2. **Expected:** All buttons have descriptive labels
3. **Expected:** Input field properly labeled
4. **Expected:** Conversation list properly announced

#### Test 10.3: Semantic HTML
**Steps:**
1. Inspect HTML structure
2. **Expected:** Proper heading hierarchy
3. **Expected:** Buttons use `<button>` elements
4. **Expected:** Links use `<a>` elements

---

### 11. Performance

#### Test 11.1: Load Time
**Steps:**
1. Navigate to `/chat`
2. Measure time to interactive
3. **Expected:** Page loads in < 2 seconds
4. **Expected:** Smooth animations (60 FPS)

#### Test 11.2: Large Conversation
**Steps:**
1. Load conversation with 100+ messages
2. **Expected:** Scrolling smooth
3. **Expected:** No lag when typing
4. **Expected:** Messages render properly

#### Test 11.3: Multiple Conversations
**Steps:**
1. Create 20+ conversations
2. **Expected:** Sidebar scrolls smoothly
3. **Expected:** Switching conversations fast
4. **Expected:** No memory leaks

---

## Automated Testing

### Component Tests (Jest + React Testing Library)

```tsx
// Example test structure (to be implemented)

describe('MessageInput', () => {
  it('should send message on Enter key', () => {
    // Test implementation
  });

  it('should add new line on Shift+Enter', () => {
    // Test implementation
  });

  it('should disable during loading', () => {
    // Test implementation
  });
});

describe('MessageList', () => {
  it('should display empty state when no messages', () => {
    // Test implementation
  });

  it('should auto-scroll to latest message', () => {
    // Test implementation
  });
});

describe('ChatInterface', () => {
  it('should create conversation on first message', () => {
    // Test implementation
  });

  it('should handle API errors gracefully', () => {
    // Test implementation
  });
});
```

---

## Bug Reporting Template

When reporting bugs, include:

```
**Title:** [Brief description]

**Steps to Reproduce:**
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Environment:**
- Browser: [Chrome/Firefox/Safari]
- Version: [Browser version]
- OS: [Windows/Mac/Linux]
- Screen Size: [1920x1080]

**Screenshots:**
[If applicable]

**Console Errors:**
[Any error messages from console]
```

---

## Test Coverage Goals

- [ ] All user flows tested
- [ ] All error cases handled
- [ ] Responsive design verified
- [ ] Accessibility compliant
- [ ] Performance benchmarks met
- [ ] Integration with tasks verified
- [ ] Dark mode working
- [ ] Keyboard navigation functional

---

## CI/CD Testing (Future)

- Unit tests for all components
- Integration tests for API calls
- E2E tests with Playwright/Cypress
- Visual regression tests
- Performance tests
- Accessibility audits (Lighthouse)
