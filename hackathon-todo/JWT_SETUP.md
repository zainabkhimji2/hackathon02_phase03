# Todo App - Environment Setup Guide

## Database Configuration

1. Create a Neon database account at [neon.tech](https://neon.tech)
2. Create a new project in Neon
3. Get your database connection string from the Neon dashboard
4. Update the `DATABASE_URL` in `backend/.env` with your Neon database URL:

```
DATABASE_URL="postgresql://username:password@ep-xxxxxxx.us-east-1.aws.neon.tech/dbname?sslmode=require"
```

## JWT Token Configuration

### Generate a Secure Secret Key

You need to generate a strong secret key for JWT tokens. Here are several methods:

#### Method 1: Using Python (if available)
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

#### Method 2: Using OpenSSL (if available)
```bash
openssl rand -base64 32
```

#### Method 3: Using Node.js (if available)
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### Method 4: Online Generator
Use a secure random string generator to create a 32+ character random string.

### Update Backend Environment Variables

In `backend/.env`, set:
- `SECRET_KEY`: Your generated secret key
- `ALGORITHM`: Should remain as `HS256` (or use `RS256` for asymmetric keys)
- `ACCESS_TOKEN_EXPIRE_MINUTES`: Token expiration time (default: 30 minutes)

Example:
```
SECRET_KEY=your_32_character_random_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Environment Files

### Backend (.env in backend/ directory)
```
DATABASE_URL=your_neon_database_url_here
SECRET_KEY=your_jwt_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ALLOWED_ORIGINS=["http://localhost:3000", "http://localhost:3001", "http://localhost:3002"]
ENVIRONMENT=development
```

### Frontend (.env in frontend/ directory)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NODE_ENV=development
```

## JWT Token Security Best Practices

1. **Keep your SECRET_KEY secure**: Never commit it to version control
2. **Use strong keys**: At least 32 characters, randomly generated
3. **Rotate keys periodically**: Change your secret key regularly
4. **Short expiration times**: Keep token expiration times reasonable (30-60 minutes for access tokens)
5. **Use HTTPS in production**: Always use HTTPS to protect tokens in transit
6. **Store tokens securely**: Use httpOnly cookies or secure local storage in the frontend

## How JWT Tokens Work in This App

1. **User Authentication**: When a user logs in, the backend creates a JWT token with the user ID
2. **Token Generation**: The token is signed with your SECRET_KEY and includes an expiration time
3. **Token Transmission**: The frontend receives the token and stores it (in localStorage or cookies)
4. **API Requests**: For protected API requests, the frontend includes the token in the Authorization header
5. **Token Verification**: The backend verifies the token with SECRET_KEY and extracts user information

## Running the Application

1. Update both .env files with your configuration
2. Start the backend: `cd backend && uvicorn main:app --reload`
3. Start the frontend: `cd frontend && npm run dev`

## Troubleshooting

If you encounter JWT-related errors:
- Verify your SECRET_KEY is set correctly in backend/.env
- Check that the ALGORITHM matches between token creation and verification
- Ensure tokens haven't expired
- Verify the token format in API requests (should be "Bearer {token}")