# Backend Guidelines

## Stack
- FastAPI
- SQLModel (ORM)
- Neon PostgreSQL

## Project Structure
- `main.py` - FastAPI app entry point
- `models.py` - SQLModel database models
- `routes/` - API route handlers
- `db.py` - Database connection

## API Conventions
- All routes under `/api/`
- Return JSON responses
- Use Pydantic models for request/response
- Handle errors with HTTPException

## Database
- Use SQLModel for all database operations
- Connection string from environment variable: DATABASE_URL

## Running
uvicorn main:app --reload --port 8000

## Environment Variables
- OPENAI_API_KEY=your_openai_api_key_here - Required for AI chatbot functionality (used by agent.py)
- DATABASE_URL=your_neon_database_url_here - Database connection string
- SECRET_KEY=your_jwt_secret_key - For JWT token signing
- BETTER_AUTH_SECRET=your_auth_secret - For Better Auth integration

### OpenAI API Key Setup
1. Get your API key from [OpenAI Platform](https://platform.openai.com/)
2. Store it securely in the `.env` file as `OPENAI_API_KEY=your_actual_key_here`
3. The key is used by the ChatAgent in `agent.py` to process natural language commands
4. Required models: gpt-4-turbo-preview or gpt-3.5-turbo (configurable via OPENAI_MODEL env var)