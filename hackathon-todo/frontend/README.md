# Physical AI & Humanoid Robotics Textbook - Frontend

This is the frontend for the Physical AI & Humanoid Robotics textbook project, built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- Interactive textbook with chapters on Physical AI and Humanoid Robotics
- RAG-powered AI chatbot for learning assistance
- User authentication with Better Auth
- Personalized learning experience based on user background
- Multi-language support (English/Urdu)

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Better Auth for authentication
- API integration for backend communication

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file based on `.env.example`:
```bash
cp .env.example .env.local
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
frontend/
├── app/                 # Next.js App Router pages
│   ├── auth/           # Authentication pages
│   ├── chapters/       # Chapter pages
│   ├── chatbot/        # AI chatbot page
│   ├── personalization/ # Personalization settings
│   └── ...             # Other pages
├── components/         # Reusable UI components
├── lib/               # Utility functions and API client
├── types/             # TypeScript type definitions
├── public/            # Static assets
└── ...
```

## Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API URL
- `BETTER_AUTH_URL` - Better Auth URL
- `BETTER_AUTH_SECRET` - Better Auth secret key
- `OPENAI_API_KEY` - OpenAI API key (for RAG chatbot)
- `QDRANT_URL` - Qdrant vector database URL
- `QDRANT_API_KEY` - Qdrant API key

## API Integration

The frontend communicates with the backend API through the client in `lib/api.ts`. All API calls follow the same pattern:

```typescript
import { api } from '@/lib/api';

// Example usage
const chapters = await api.getChapters();
const response = await api.getChatResponse('What is kinematics?');
```