# Floating Action Button Component

## Overview
A floating action button component that opens a task creation modal when clicked. Positioned in the bottom-right corner of the screen with animations and proper accessibility.

## Features
- Positioned in bottom-right corner using `fixed` positioning
- Plus icon with rotation animation on hover
- Framer Motion animations for interactive feedback
- Opens modal with TaskForm when clicked
- Accessible with proper ARIA labels
- Responsive design
- Loading state support

## Props
- `onTaskSubmit`: Function to handle task submission (required)
- `loading`: Boolean to show loading state (optional)

## Usage
```tsx
<FloatingButton
  onTaskSubmit={handleCreateTask}
  loading={loading}
/>
```

## Dependencies
- Aceternity UI components
- Framer Motion for animations
- Lucide React for icons
- TaskForm component