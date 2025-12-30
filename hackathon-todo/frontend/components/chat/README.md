# Chat Components

This directory contains React components for the AI chatbot interface that allows users to manage tasks through natural language conversation.

## Components

### ChatInterface
The main container component that orchestrates the chat experience.

**Features:**
- Manages chat state (messages, conversations, loading, errors)
- Handles conversation switching
- Integrates MessageList and MessageInput components
- Manages API calls for sending/receiving messages
- Implements conversation history persistence
- Error handling with user-friendly messages

**Props:**
- `className?: string` - Optional CSS classes for styling

**Usage:**
```tsx
import ChatInterface from '@/components/chat/ChatInterface';

export default function ChatPage() {
  return (
    <div className="h-screen">
      <ChatInterface />
    </div>
  );
}
```

---

### MessageList
Displays the conversation messages with proper styling and animations.

**Features:**
- Shows user and assistant messages with different styling
- Auto-scrolls to latest message
- Displays loading indicators for AI responses
- Handles empty state with helpful prompts
- Formats timestamps relative to current time
- Smooth animations for message appearance

**Props:**
- `messages: Message[]` - Array of message objects to display
- `isLoading?: boolean` - Shows loading indicator when true
- `className?: string` - Optional CSS classes for styling

**Message Interface:**
```typescript
interface Message {
  id: string;
  conversation_id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  created_at: string;
}
```

**Usage:**
```tsx
import MessageList from '@/components/chat/MessageList';

<MessageList
  messages={messages}
  isLoading={isLoadingResponse}
  className="flex-1"
/>
```

---

### MessageInput
User input component for composing and sending messages.

**Features:**
- Auto-resizing textarea based on content
- Enter key to send (Shift+Enter for new line)
- Character count display (shown when approaching limit)
- Disables during AI processing
- Loading indicator on send button
- Keyboard shortcuts
- Maximum character limit (1000 chars)

**Props:**
- `onSendMessage: (message: string) => void` - Callback when message is sent
- `isLoading?: boolean` - Disables input and shows loading state
- `disabled?: boolean` - Disables the input field
- `placeholder?: string` - Input placeholder text
- `className?: string` - Optional CSS classes for styling

**Usage:**
```tsx
import MessageInput from '@/components/chat/MessageInput';

<MessageInput
  onSendMessage={handleSendMessage}
  isLoading={isLoadingResponse}
  placeholder="Type a message..."
/>
```

---

## Integration with API

The chat components use the API client from `@/lib/api.ts`:

### API Methods Used:
- `api.sendChatMessage(messageData, token)` - Send a chat message
- `api.getConversations(token)` - Get all user conversations
- `api.getConversationMessages(conversationId, token)` - Get messages for a conversation
- `api.deleteConversation(conversationId, token)` - Delete a conversation

### API Endpoints:
- `POST /api/v1/chat` - Send a message and get AI response
- `GET /api/v1/conversations` - Get user's conversations
- `GET /api/v1/conversations/:id/messages` - Get conversation messages
- `DELETE /api/v1/conversations/:id` - Delete a conversation

---

## Features

### Conversation Management
- Create new conversations automatically when sending first message
- Switch between multiple conversations
- Delete conversations with confirmation
- Auto-select most recent conversation on load

### Message Handling
- Optimistic UI updates (messages appear immediately)
- Error handling with rollback on failure
- Loading states during AI processing
- Proper error messages for service unavailability

### User Experience
- Responsive design (mobile and desktop)
- Smooth animations and transitions
- Auto-scrolling to latest messages
- Empty state with helpful examples
- Character limit indicators
- Keyboard shortcuts

### Error Handling
- Network error detection
- API error messages
- Service unavailability handling
- User-friendly error messages
- Dismissible error banners

---

## Styling

All components use:
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons
- Dark mode support
- Responsive design patterns

### Color Scheme:
- User messages: Blue (bg-blue-600)
- Assistant messages: Gray (bg-gray-100 dark:bg-gray-800)
- Active conversation: Blue highlight
- Loading state: Purple accent

---

## Accessibility

- Proper ARIA labels on interactive elements
- Keyboard navigation support
- Focus management
- Semantic HTML structure
- Screen reader friendly

---

## Performance Optimizations

- Optimistic UI updates
- Lazy loading of conversations
- Efficient re-renders with React.memo
- Smooth animations with Framer Motion
- Auto-scroll optimization

---

## Example Natural Language Commands

The chatbot can understand commands like:
- "Add buy groceries to my list"
- "Show my pending tasks"
- "Mark task 3 as done"
- "Delete task 5"
- "Update task 2 priority to high"

---

## Related Files

- `/app/chat/page.tsx` - Chat page route
- `/types/chat.ts` - TypeScript interfaces
- `/lib/api.ts` - API client methods
- `/context/AuthContext.tsx` - Authentication state

---

## Future Enhancements

Potential improvements:
- Streaming AI responses
- Message reactions
- File attachments
- Voice input
- Message editing
- Search within conversations
- Export conversation history
- Multi-language support
