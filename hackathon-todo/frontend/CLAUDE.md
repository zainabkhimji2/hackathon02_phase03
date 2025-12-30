# Frontend Guidelines

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS

## Patterns
- Use server components by default
- Client components only when needed (interactivity)
- API calls go through `/lib/api.ts`

## Component Structure
- `/components` - Reusable UI components
- `/app` - Pages and layouts

## API Client
All backend calls should use the api client:

import { api } from '@/lib/api'
const tasks = await api.getTasks()

## Chatbot Integration
The application includes an AI chatbot feature accessible via the ChatInterface component:

import { api } from '@/lib/api'
// Send chat messages
const response = await api.sendChatMessage({ message: "Add a task: Buy groceries" }, token);

// Get conversation history
const conversations = await api.getConversations(token);
const messages = await api.getConversationMessages(conversationId, token);

## Chat Components
- `/components/chat/` - Contains ChatInterface, MessageList, MessageInput, etc.
- `/app/chat/page.tsx` - Main chat page
- Uses framer-motion for smooth animations
- Implements ViewToggle for switching between task and chat views

## Styling
- Use Tailwind CSS classes
- No inline styles
- Follow existing component patterns