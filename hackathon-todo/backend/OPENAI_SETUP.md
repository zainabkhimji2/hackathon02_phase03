# OpenAI API Key Setup

## Overview
The AI chatbot functionality requires an OpenAI API key to process natural language commands and interact with the OpenAI API.

## Getting an OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to "API Keys" section in your account settings
4. Create a new API key and copy it securely

## Configuration

### Backend Configuration
1. Open the backend `.env` file: `/hackathon-todo/backend/.env`
2. Find the `OPENAI_API_KEY` variable
3. Replace `your_openai_api_key_here` with your actual API key:

```
OPENAI_API_KEY=sk-...your-actual-api-key-here
```

### Supported Models
By default, the system uses `gpt-4-turbo-preview`. You can change this by setting:
```
OPENAI_MODEL=gpt-4-turbo-preview
```

Alternative options:
- `gpt-4-turbo-preview`
- `gpt-4`
- `gpt-3.5-turbo`

## Security Notes
- Never commit your actual API key to version control
- The API key is only used on the backend and is never exposed to the frontend
- Keep your API key secure and regenerate it if compromised

## Troubleshooting
- If you get "API key required" errors, verify the key is set in the backend `.env` file
- Make sure to restart the backend server after updating the environment variables
- Check that your OpenAI account has sufficient credits/billing enabled