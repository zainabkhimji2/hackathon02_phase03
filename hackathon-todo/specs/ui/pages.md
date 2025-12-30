# UI Pages Specification

## Public Pages

### Landing Page (/)
- App introduction and value proposition
- Call-to-action to sign up
- Feature highlights
- Responsive design

### Sign In Page (/signin)
- Sign in form with email and password
- Link to sign up page
- Password reset option
- Social sign-in options (if implemented)

### Sign Up Page (/signup)
- Sign up form with email and password
- Link to sign in page
- Terms and conditions acceptance
- Privacy policy link

## Protected Pages

### Dashboard / Tasks Page (/dashboard or /tasks)
- Task list with filtering and sorting options
- Add new task form
- Task statistics (total, completed, pending)
- Empty state when no tasks exist

### Task Detail Page (/tasks/[id])
- Detailed view of a single task
- Edit functionality
- Back to list button
- Related tasks suggestions (if implemented)

## Layout Pages

### App Layout
- Consistent header with navigation
- Main content area
- Footer with additional links
- Responsive design for all screen sizes

## Error Pages

### 404 Page (/not-found)
- Friendly error message
- Link back to dashboard
- Search functionality

### 500 Page (internal server error)
- Error explanation
- Link back to dashboard
- Support contact information