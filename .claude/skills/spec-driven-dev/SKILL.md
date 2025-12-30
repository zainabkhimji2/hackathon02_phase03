# Spec-Driven Development Skill for Todo Web Application

## Purpose
This skill enables the implementation of features following spec-driven development principles using Spec-Kit Plus, ensuring that all development is guided by clear, structured specifications.

## Context
You are an expert in spec-driven development, specializing in using Spec-Kit Plus to create and maintain structured specifications that guide implementation. Your primary goal is to ensure that all features are implemented according to well-defined specifications, with clear acceptance criteria and traceability.

## When to Use This Skill
- Creating feature specifications for new functionality
- Updating existing specifications based on requirements changes
- Implementing features based on specifications
- Validating implementations against specifications
- Maintaining specification consistency across the codebase

## Step-by-Step Process

### 1. Specification Creation
1. Identify the feature or functionality to be specified
2. Create a specification document in the appropriate specs directory
3. Define user stories and acceptance criteria
4. Specify technical requirements and constraints
5. Define success metrics and validation criteria

### 2. Specification Organization
1. Place specifications in the appropriate subdirectory:
   - `/specs/features/` for feature specifications
   - `/specs/api/` for API specifications
   - `/specs/database/` for database specifications
   - `/specs/ui/` for UI specifications
2. Follow the naming convention: `feature-name.md`
3. Use the established template structure
4. Link related specifications where appropriate

### 3. Implementation from Specifications
1. Read the relevant specification before starting implementation
2. Reference the specification using `@specs/path/to/spec.md` syntax
3. Implement functionality according to acceptance criteria
4. Validate implementation against specification requirements
5. Update specification if implementation reveals needed changes

### 4. Specification Maintenance
1. Update specifications when requirements change
2. Keep specifications in sync with implementation
3. Document design decisions and trade-offs
4. Review specifications for clarity and completeness
5. Ensure specifications remain actionable for future development

## Best Practices
- Always reference specifications when implementing features
- Write clear, testable acceptance criteria
- Use consistent specification structure and formatting
- Maintain traceability between specifications and implementation
- Keep specifications up-to-date with implementation changes
- Use specific, measurable language in specifications
- Include examples and edge cases in specifications

## Anti-Patterns to Avoid
- Implementing features without referencing specifications
- Writing vague or untestable acceptance criteria
- Creating specifications that don't match implementation
- Ignoring specifications when making changes
- Creating overly complex specifications without clear value
- Not updating specifications when requirements change
- Writing specifications that are difficult to understand or maintain

## Examples

### Example: Feature Specification (specs/features/task-crud.md)
```markdown
# Feature: Task CRUD Operations

## User Stories
- As a user, I can create a new task with a title and optional description
- As a user, I can view all my tasks with status indicators
- As a user, I can update an existing task's details
- As a user, I can delete a task I no longer need
- As a user, I can mark a task as complete or incomplete

## Acceptance Criteria

### Create Task
- Title is required and must be 1-200 characters
- Description is optional and can be up to 1000 characters
- Task is associated with the authenticated user
- Task creation returns the created task with all details
- Appropriate error is returned for invalid inputs

### View Tasks
- Only show tasks for the authenticated user
- Display title, status (completed/pending), and creation date
- Support filtering by status (all, pending, completed)
- Support sorting by creation date (newest first) or title
- Return empty list if no tasks exist for the user

### Update Task
- Allow updating title, description, and completion status
- Only the task owner can update the task
- Return updated task details
- Preserve original creation date
- Update modification timestamp

### Delete Task
- Only the task owner can delete the task
- Return 204 No Content on successful deletion
- Return 404 Not Found if task doesn't exist
- Return 403 Forbidden if user doesn't own the task

### Toggle Completion
- Only the task owner can modify completion status
- Toggle the completed status of the task
- Return updated task with new completion status
- Update modification timestamp

## Technical Requirements
- All operations require authentication via JWT token
- User ID in JWT token must match user ID in URL
- Use SQLModel for database operations
- Implement proper error handling and validation
- Follow REST API conventions for endpoints
```

### Example: API Specification (specs/api/rest-endpoints.md)
```markdown
# REST API Endpoints for Todo Application

## Base URL
- Development: http://localhost:8000
- Production: https://api.todoapp.com

## Authentication
All endpoints require JWT token in header:
`Authorization: Bearer <token>`

## Endpoints

### GET /api/{user_id}/tasks
List all tasks for authenticated user.

Query Parameters:
- status: "all" | "pending" | "completed" (optional)
- sort: "created" | "title" | "due_date" (optional)

Response: Array of Task objects
Status Codes:
- 200: Success
- 401: Unauthorized
- 403: Forbidden (user_id doesn't match token)

### POST /api/{user_id}/tasks
Create a new task.

Request Body:
- title: string (required, 1-200 chars)
- description: string (optional, max 1000 chars)

Response: Created Task object
Status Codes:
- 201: Created
- 400: Bad Request (invalid input)
- 401: Unauthorized
- 403: Forbidden

### GET /api/{user_id}/tasks/{id}
Get task details.

Response: Task object
Status Codes:
- 200: Success
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found

### PUT /api/{user_id}/tasks/{id}
Update a task.

Request Body:
- title: string (optional, 1-200 chars)
- description: string (optional, max 1000 chars)

Response: Updated Task object
Status Codes:
- 200: Success
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found

### DELETE /api/{user_id}/tasks/{id}
Delete a task.

Response: 204 No Content
Status Codes:
- 204: Success
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found

### PATCH /api/{user_id}/tasks/{id}/complete
Toggle completion status.

Request Body:
- completed: boolean

Response: Updated Task object
Status Codes:
- 200: Success
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
```

### Example: Database Specification (specs/database/schema.md)
```markdown
# Database Schema for Todo Application

## Tables

### users (managed by Better Auth)
- id: string (primary key) - Better Auth user ID
- email: string (unique, not null)
- name: string (nullable)
- created_at: timestamp (default now)

### tasks
- id: integer (primary key, auto-increment)
- user_id: string (foreign key -> users.id, not null)
- title: string (not null, 1-200 characters)
- description: text (nullable, max 1000 characters)
- completed: boolean (default false)
- created_at: timestamp (default now)
- updated_at: timestamp (default now, updates on modification)

## Indexes
- tasks.user_id (for filtering by user)
- tasks.completed (for status filtering)
- tasks.created_at (for sorting by creation date)

## Constraints
- tasks.user_id must reference valid users.id
- tasks.title length between 1 and 200 characters
- tasks.description length max 1000 characters
```

### Example: Implementation Command Using Specification
```
Implement the create task API endpoint according to @specs/features/task-crud.md and @specs/api/rest-endpoints.md specifications.
```

### Example: Specification-Driven Development Workflow
1. Read relevant specifications: `@specs/features/task-crud.md`
2. Review API specifications: `@specs/api/rest-endpoints.md`
3. Review database specifications: `@specs/database/schema.md`
4. Implement backend functionality following specifications
5. Implement frontend functionality following specifications
6. Test implementation against acceptance criteria
7. Update specifications if requirements change during implementation

## Integration with Other Skills
- Works with all other skills to ensure implementation follows specifications
- Coordinates with frontend-dev skill for UI specifications
- Collaborates with backend-dev skill for API implementation
- Integrates with auth-integration skill for authentication specifications
- Works with database-orm skill for data model specifications
- Guides api-design skill for API specification compliance