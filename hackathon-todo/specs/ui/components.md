# UI Components Specification

## Core Components

### TaskItem Component
- Displays a single task with title, description, and status
- Shows creation date
- Has action buttons for edit, delete, toggle completion
- Responsive design for mobile and desktop
- Visual indication of completed tasks

### TaskList Component
- Displays multiple TaskItem components
- Supports filtering by status (all, pending, completed)
- Supports sorting by date or title
- Empty state when no tasks exist
- Loading state during data fetch

### TaskForm Component
- Form for creating and editing tasks
- Title input field (required, 1-200 characters)
- Description textarea (optional, max 1000 characters)
- Submit button with validation
- Error display for validation messages

### Auth Components
- SignInForm: Email and password inputs
- SignUpForm: Email, password, and confirm password inputs
- ProtectedRoute: Component that redirects unauthenticated users

## Layout Components

### Header Component
- App logo/title
- Navigation links
- User profile dropdown when authenticated
- Sign out button when authenticated

### MainLayout Component
- Responsive layout with header, main content, and footer
- Mobile-friendly navigation
- Consistent styling across pages