# REST API Standards and Best Practices

## HTTP Methods
- GET: Retrieve resources (safe, idempotent)
- POST: Create new resources
- PUT: Update entire resource (idempotent)
- PATCH: Partial resource updates
- DELETE: Remove resources (idempotent)

## URL Design
- Use nouns, not verbs: `/users` not `/getUsers`
- Use plural nouns: `/users` not `/user`
- Use nested URLs for relationships: `/users/{id}/tasks`
- Use hyphens for multi-word resources: `/user-profiles`
- Avoid underscores in URLs

## Status Codes
- 200: OK (for GET, PUT, PATCH)
- 201: Created (for successful POST)
- 204: No Content (for successful DELETE)
- 400: Bad Request (invalid request)
- 401: Unauthorized (authentication required)
- 403: Forbidden (authorized but not allowed)
- 404: Not Found (resource doesn't exist)
- 422: Unprocessable Entity (validation errors)
- 500: Internal Server Error (server issues)

## Request/Response Design
- Use JSON for request and response bodies
- Use consistent field naming (camelCase for JSON)
- Implement proper pagination for collections
- Include metadata in responses where needed
- Use appropriate content types

## Error Handling
- Use consistent error response format
- Include error codes and human-readable messages
- Don't expose internal system details
- Log errors on the server side
- Handle validation errors specifically

## Authentication
- Use standard authentication schemes
- Include authentication in API documentation
- Implement proper token refresh mechanisms
- Secure sensitive endpoints appropriately
- Consider rate limiting for authenticated endpoints

## Versioning
- Use URI versioning: `/api/v1/users`
- Or header-based versioning
- Maintain backward compatibility when possible
- Document breaking changes clearly
- Plan for deprecation of old versions

## Documentation
- Use OpenAPI/Swagger for API documentation
- Include example requests and responses
- Document all parameters and constraints
- Provide authentication instructions
- Include error response examples