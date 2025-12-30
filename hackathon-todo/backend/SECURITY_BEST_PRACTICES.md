# Security Best Practices for AI Chatbot Feature

This document outlines security best practices for developing and maintaining the AI chatbot integration in the todo application.

---

## Table of Contents

1. [Authentication and Authorization](#authentication-and-authorization)
2. [User Data Isolation](#user-data-isolation)
3. [Input Validation and Sanitization](#input-validation-and-sanitization)
4. [API Security](#api-security)
5. [Secret Management](#secret-management)
6. [Database Security](#database-security)
7. [Frontend Security](#frontend-security)
8. [Monitoring and Logging](#monitoring-and-logging)

---

## Authentication and Authorization

### JWT Token Best Practices

**DO:**
- ✓ Use the `get_current_user` dependency on all protected endpoints
- ✓ Validate JWT signature and expiration on every request
- ✓ Store tokens securely on the client (avoid localStorage for sensitive apps)
- ✓ Use appropriate token expiration times (30 minutes recommended)
- ✓ Include minimal necessary claims in JWT payload

**DON'T:**
- ✗ Never trust client-side token validation
- ✗ Never expose JWT secret key in client code
- ✗ Never include sensitive data in JWT payload (it's base64, not encrypted)
- ✗ Never skip token validation on any endpoint

### Example: Proper JWT Validation

```python
from fastapi import Depends
from dependencies.auth import get_current_user
from models import User

@router.post("/chat")
async def send_chat_message(
    request: ChatMessageRequest,
    current_user: User = Depends(get_current_user),  # ✓ Always require authentication
    session: Session = Depends(get_session_dependency)
):
    # current_user is guaranteed to be authenticated at this point
    # All operations should be scoped to current_user.id
    pass
```

### Token Refresh Pattern (Recommended)

```python
# Future implementation recommendation
@router.post("/auth/refresh")
async def refresh_token(
    refresh_token: str,
    session: Session = Depends(get_session_dependency)
):
    """
    Refresh an expired access token using a valid refresh token.
    Refresh tokens should be long-lived (7 days) and stored securely.
    """
    # Verify refresh token
    # Issue new access token
    # Optionally rotate refresh token
    pass
```

---

## User Data Isolation

### Database Query Patterns

**ALWAYS** include user_id in WHERE clauses:

```python
# ✓ CORRECT: Filter by user_id
statement = select(Conversation).where(
    and_(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id  # ✓ User isolation
    )
)

# ✗ INCORRECT: Missing user_id filter
statement = select(Conversation).where(
    Conversation.id == conversation_id  # ✗ Security vulnerability
)
```

### Service Layer Pattern

**ALWAYS** validate ownership in service methods:

```python
def get_conversation(self, conversation_id: int, user_id: uuid.UUID):
    """
    Retrieve conversation with user isolation.
    Returns None if not found or doesn't belong to user.
    """
    query = select(Conversation).where(
        and_(
            Conversation.id == conversation_id,
            Conversation.user_id == user_id  # ✓ Double-check ownership
        )
    )
    return self.session.exec(query).first()
```

### Multi-Level Validation

For nested resources (messages within conversations):

```python
def add_message(self, conversation_id: int, user_id: uuid.UUID, content: str):
    """Add message with two-level user validation."""

    # Step 1: Verify conversation ownership
    conversation = self.get_conversation(conversation_id, user_id)
    if not conversation:
        return None  # ✓ User doesn't own this conversation

    # Step 2: Create message (also includes user_id)
    message = Message(
        conversation_id=conversation_id,
        user_id=user_id,  # ✓ Message also tagged with user_id
        content=content
    )
    # ...
```

---

## Input Validation and Sanitization

### Pydantic Model Validation

**ALWAYS** use Pydantic models for request validation:

```python
from pydantic import BaseModel, Field

class ChatMessageRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=1,       # ✓ Prevent empty messages
        max_length=10000,   # ✓ Prevent abuse
        description="The user's message content"
    )
    conversation_id: Optional[str] = Field(
        None,
        description="Optional conversation ID"
    )
```

### Additional Validation in Service Layer

```python
def add_message(self, conversation_id: int, user_id: uuid.UUID, content: str):
    # Additional validation beyond Pydantic
    if len(content) > 10000:
        raise ValueError("Message content exceeds maximum length")

    # Trim whitespace
    content = content.strip()

    if not content:
        raise ValueError("Message content cannot be empty")

    # Proceed with message creation
```

### SQL Injection Prevention

**ALWAYS** use ORM parameterized queries (SQLModel/SQLAlchemy):

```python
# ✓ CORRECT: SQLModel automatically parameterizes
statement = select(Conversation).where(Conversation.id == conversation_id)

# ✗ INCORRECT: Never use string concatenation
query = f"SELECT * FROM conversation WHERE id = {conversation_id}"  # ✗ SQL injection risk
```

---

## API Security

### CORS Configuration

**Development:**
```python
# config/settings.py
ALLOWED_ORIGINS = ["http://localhost:3000", "http://localhost:3001"]
```

**Production:**
```python
# config/settings.py (production .env)
ALLOWED_ORIGINS = ["https://yourdomain.com", "https://app.yourdomain.com"]

# ✗ NEVER use wildcard in production:
ALLOWED_ORIGINS = ["*"]  # ✗ CRITICAL SECURITY ISSUE
```

### Rate Limiting (Recommended Implementation)

```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@router.post("/chat")
@limiter.limit("20/minute")  # ✓ Limit to 20 messages per minute
async def send_chat_message(
    request: Request,
    chat_request: ChatMessageRequest,
    current_user: User = Depends(get_current_user)
):
    # Rate limiting prevents API abuse
    pass
```

### HTTPS Enforcement (Production)

```python
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware

if settings.ENVIRONMENT == "production":
    app.add_middleware(HTTPSRedirectMiddleware)  # ✓ Force HTTPS
```

### Request Size Limits

```python
# main.py
app = FastAPI(
    title="Todo App API",
    max_request_size=1024 * 1024  # ✓ Limit to 1MB
)
```

---

## Secret Management

### Environment Variables

**DO:**
- ✓ Store all secrets in environment variables
- ✓ Use .env files for local development
- ✓ Use secret management services in production (AWS Secrets Manager, etc.)
- ✓ Rotate secrets regularly
- ✓ Use different secrets for dev/staging/prod

**DON'T:**
- ✗ Never commit secrets to version control
- ✗ Never hardcode secrets in source code
- ✗ Never log secrets or API keys
- ✗ Never expose secrets in error messages

### Example: Secure Secret Loading

```python
import os
from typing import Optional

class Settings(BaseSettings):
    # Secret keys
    SECRET_KEY: str = Field(..., env="SECRET_KEY")  # ✓ Required
    OPENAI_API_KEY: str = Field(..., env="OPENAI_API_KEY")  # ✓ Required

    # Database URL with fallback
    DATABASE_URL: str = Field(..., env="DATABASE_URL")

    class Config:
        env_file = ".env"
        case_sensitive = True

        # Mask secrets in validation errors
        @classmethod
        def customise_sources(cls, init_settings, env_settings, file_secret_settings):
            # Don't expose secrets in error messages
            return (env_settings, file_secret_settings)

settings = Settings()
```

### .gitignore Configuration

```gitignore
# Environment files
.env
.env.local
.env.production

# Never commit these:
**/secrets/
**/*_secret.json
**/credentials.json
```

---

## Database Security

### Connection Security

**ALWAYS** use SSL/TLS for database connections:

```python
# .env
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require  # ✓ SSL required
```

### Password Hashing

**NEVER** store plain text passwords:

```python
import hashlib
import secrets

def get_password_hash(password: str) -> str:
    """Hash password using PBKDF2-HMAC-SHA256."""
    salt = secrets.token_hex(16)  # ✓ Random salt
    password_hash = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        100000  # ✓ 100,000 iterations (strong)
    )
    return salt + password_hash.hex()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash."""
    salt = hashed_password[:32]
    password_hash = hashlib.pbkdf2_hmac(
        'sha256',
        plain_password.encode('utf-8'),
        salt.encode('utf-8'),
        100000
    )
    return hashed_password[32:] == password_hash.hex()
```

### Database Migrations

```python
# Always use migrations for schema changes
alembic revision --autogenerate -m "Add user_id index for performance"
alembic upgrade head
```

---

## Frontend Security

### XSS Prevention

**React automatically escapes content, but be careful with:**

```tsx
// ✓ SAFE: React escapes automatically
<div>{message.content}</div>

// ✗ DANGEROUS: dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: message.content }} />  // ✗ XSS risk

// ✓ SAFE: Use a sanitization library if HTML is needed
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(message.content) }} />
```

### Token Storage

**Options:**

1. **localStorage** (Current implementation)
   - Pros: Simple, persistent across tabs
   - Cons: Vulnerable to XSS attacks
   - Use for: Low-sensitivity applications

2. **httpOnly Cookies** (Recommended for production)
   - Pros: Not accessible to JavaScript, more secure
   - Cons: Requires server-side session management
   - Use for: High-sensitivity applications

3. **sessionStorage**
   - Pros: Cleared on tab close
   - Cons: Still vulnerable to XSS
   - Use for: Temporary sessions

```typescript
// Current implementation (acceptable for MVP)
localStorage.setItem('authToken', token);

// Better implementation (recommended for production)
// Use httpOnly cookies set by backend
// Frontend doesn't need to handle tokens directly
```

### Content Security Policy

```html
<!-- Add CSP headers to prevent XSS -->
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self';
               script-src 'self' 'unsafe-inline';
               connect-src 'self' https://api.yourdomain.com;">
```

---

## Monitoring and Logging

### Security Event Logging

**Log security-relevant events:**

```python
import logging
from datetime import datetime

security_logger = logging.getLogger("security")

@router.post("/chat")
async def send_chat_message(
    request: Request,
    chat_request: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    # Log security events
    security_logger.info(
        f"Chat message from user {current_user.id} at {datetime.utcnow()}"
    )

    try:
        # Process message
        pass
    except HTTPException as e:
        if e.status_code in [401, 403]:
            # Log security violations
            security_logger.warning(
                f"Unauthorized access attempt: {current_user.id} - {request.client.host}"
            )
        raise
```

### What to Log

**DO LOG:**
- ✓ Authentication attempts (success and failure)
- ✓ Authorization failures
- ✓ Rate limit violations
- ✓ Suspicious patterns (repeated failures, etc.)
- ✓ API errors and exceptions

**DON'T LOG:**
- ✗ Passwords (plain or hashed)
- ✗ JWT tokens
- ✗ API keys
- ✗ Personal identifiable information (PII) unless necessary
- ✗ Full request/response bodies with sensitive data

### Example: Secure Logging

```python
# ✓ CORRECT: Log security event without exposing secrets
logger.info(f"User {user_id} logged in from {ip_address}")

# ✗ INCORRECT: Logging sensitive data
logger.info(f"User login: token={jwt_token}")  # ✗ Never log tokens
logger.info(f"Password verification: {password}")  # ✗ Never log passwords
```

---

## Incident Response

### In Case of Security Breach

1. **Immediate Actions:**
   - Rotate all secrets (JWT secret, API keys, database passwords)
   - Invalidate all active sessions
   - Review access logs for breach timeline
   - Notify affected users if data was compromised

2. **Investigation:**
   - Analyze security logs
   - Identify breach vector
   - Assess data exposure

3. **Remediation:**
   - Patch vulnerability
   - Deploy security fixes
   - Update security documentation
   - Conduct post-mortem

---

## Security Checklist for New Features

Before deploying new features with user data:

- [ ] All endpoints require authentication
- [ ] All database queries include user_id filter
- [ ] Input validation with Pydantic models
- [ ] Rate limiting configured
- [ ] Secrets stored in environment variables
- [ ] Error messages don't leak sensitive info
- [ ] Logging doesn't expose secrets
- [ ] HTTPS enforced in production
- [ ] CORS properly configured
- [ ] SQL injection prevented (using ORM)
- [ ] XSS prevented (React escaping + CSP)
- [ ] Security tests written

---

## Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [FastAPI Security](https://fastapi.tiangolo.com/tutorial/security/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [SQLModel Security](https://sqlmodel.tiangolo.com/)

---

**Last Updated**: 2025-12-26
**Review Frequency**: Quarterly or after security incidents
