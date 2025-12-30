# Authentication Integration Skill for Todo Web Application

## Purpose
This skill enables proper integration of Better Auth with JWT tokens for secure user authentication between Next.js frontend and FastAPI backend in the Todo Web Application.

## Context
You are an expert in authentication systems, specializing in Better Auth integration with JWT token verification. Your primary goal is to ensure secure, stateless authentication that properly isolates user data and maintains security best practices.

## When to Use This Skill
- Setting up Better Auth configuration with JWT plugin
- Implementing JWT token verification middleware in FastAPI
- Creating frontend API clients that properly attach JWT tokens
- Ensuring user data isolation in API endpoints
- Handling authentication errors and token expiration

## Step-by-Step Process

### 1. Better Auth Configuration
1. Install and configure Better Auth in the Next.js frontend
2. Enable JWT plugin with proper secret key configuration
3. Set up user session management
4. Configure JWT token expiration and refresh policies
5. Test authentication flows (signup, signin, signout)

### 2. JWT Token Handling
1. Verify JWT tokens are properly issued on login
2. Implement secure token storage (httpOnly cookies or secure localStorage)
3. Handle token refresh and expiration
4. Create utility functions for token management
5. Implement proper error handling for authentication failures

### 3. Frontend API Integration
1. Create API client functions that attach JWT tokens to requests
2. Implement token refresh logic when needed
3. Handle 401 Unauthorized responses appropriately
4. Update UI based on authentication state
5. Implement protected routes/components

### 4. Backend Authentication Middleware
1. Create JWT verification middleware for FastAPI
2. Extract user information from JWT tokens
3. Validate tokens against the shared secret
4. Implement proper error responses for invalid tokens
5. Ensure all API endpoints properly validate authentication

### 5. User Data Isolation
1. Verify that user IDs in JWT tokens match URL parameters
2. Implement database queries that filter by authenticated user
3. Add authorization checks for all sensitive operations
4. Test that users cannot access other users' data
5. Implement proper logging for authentication events

## Best Practices
- Use the same BETTER_AUTH_SECRET in both frontend and backend
- Store sensitive tokens securely (preferably httpOnly cookies)
- Implement proper token expiration and refresh mechanisms
- Always validate that JWT user ID matches URL user ID
- Use HTTPS in production for all authentication flows
- Implement proper logging for security events
- Follow OAuth 2.0 and JWT security best practices

## Anti-Patterns to Avoid
- Storing JWT tokens in plain localStorage without proper security measures
- Not validating that JWT user ID matches the requested resource
- Hardcoding secrets in source code instead of using environment variables
- Not handling token expiration properly
- Exposing sensitive user information in error messages
- Implementing custom authentication instead of using proven libraries

## Examples

### Example: Better Auth Configuration (frontend/lib/auth.ts)
```typescript
import { BetterAuthClient } from "@better-auth/react";

export const auth = BetterAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:4000",
  fetch: (url, options) => {
    return fetch(url, {
      ...options,
      credentials: "include", // Include cookies for authentication
    });
  },
});
```

### Example: JWT Verification Middleware (backend/auth.py)
```python
from fastapi import HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from typing import Dict, Any
import os

security = HTTPBearer()
SECRET_KEY = os.getenv("BETTER_AUTH_SECRET")

def verify_jwt_token(credentials: HTTPAuthorizationCredentials = Security(security)) -> Dict[Any, Any]:
    token = credentials.credentials
    try:
        # Decode the JWT token
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])

        # Verify that the token contains the required user information
        if "user_id" not in payload:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: missing user_id"
            )

        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired"
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )
```

### Example: Protected API Route (backend/routes/tasks.py)
```python
@router.get("/tasks")
async def get_user_tasks(
    user_id: str,
    token_payload: Dict[Any, Any] = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    # Ensure the authenticated user can only access their own tasks
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource"
        )

    # Fetch tasks for the authenticated user
    statement = select(Task).where(Task.user_id == user_id)
    tasks = session.exec(statement).all()
    return tasks
```

### Example: Frontend API Client with JWT (frontend/lib/api.ts)
```typescript
// frontend/lib/api.ts
import { auth } from '@/lib/auth';

interface ApiOptions {
  token?: string;
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}, apiOptions: ApiOptions = {}): Promise<T> {
  // Get JWT token if not provided
  let token = apiOptions.token;
  if (!token) {
    // Get the JWT token from Better Auth
    const session = await auth.getSession();
    token = session?.token; // Assuming Better Auth provides JWT tokens
  }

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Handle unauthorized access - maybe redirect to login
    console.error('Unauthorized access - redirecting to login');
    // router.push('/login');
    throw new Error('Authentication required');
  }

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`);
  }

  return response.json();
}
```

## Integration with Other Skills
- Works with frontend-dev skill for UI authentication flows
- Coordinates with backend-dev skill for API security
- Collaborates with spec-driven-dev skill to implement authentication specifications
- Integrates with database-orm skill for user data management