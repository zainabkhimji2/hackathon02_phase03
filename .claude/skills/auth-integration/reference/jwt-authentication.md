# JWT Authentication Implementation Guide

## JWT Token Structure
- Header: Algorithm and token type
- Payload: Claims including user identity
- Signature: Verification signature
- Proper encoding and decoding

## Security Best Practices
- Use strong secret keys (at least 256 bits)
- Implement proper token expiration
- Use HTTPS in production
- Store tokens securely (httpOnly cookies preferred)
- Validate tokens on every protected endpoint

## Better Auth Integration
- Configure JWT plugin properly
- Set up proper secret key matching
- Handle token refresh mechanisms
- Implement proper session management
- Configure token expiration policies

## FastAPI JWT Middleware
- Create reusable JWT verification dependencies
- Handle token extraction from headers
- Validate token signatures properly
- Extract user information from tokens
- Handle token expiration and invalid tokens

## User Data Isolation
- Always verify user ID in token matches URL parameters
- Implement proper authorization checks
- Filter database queries by authenticated user
- Prevent cross-user data access
- Log authentication events properly

## Error Handling
- Return 401 for invalid/missing tokens
- Return 403 for unauthorized access
- Provide clear error messages without exposing system details
- Implement proper error logging
- Handle token refresh scenarios

## Token Lifecycle
- Token creation during authentication
- Token validation on protected routes
- Token refresh mechanisms
- Token revocation/logout
- Session management considerations