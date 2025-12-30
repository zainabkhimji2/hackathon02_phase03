# SearchBar Component

A debounced search input component with clear button and Aceternity UI styling for the task management application.

## Features

- **Debounced Search**: Automatically delays search calls by 300ms to optimize performance
- **Clear Button**: Shows a clear button when there's text in the input field
- **Aceternity UI Styling**: Beautiful animations and styling with gradient effects
- **Keyboard Accessible**: Proper ARIA labels and keyboard navigation support
- **Responsive Design**: Works well on all screen sizes

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| onSearch | `(query: string) => void` | Yes | - | Callback function called when search query changes after debounce |
| placeholder | `string` | No | `'Search tasks...'` | Placeholder text for the search input |
| className | `string` | No | `''` | Additional CSS classes to apply to the container |

## Usage

```tsx
import SearchBar from '@/components/tasks/SearchBar';

const MyComponent = () => {
  const handleSearch = (query: string) => {
    console.log('Searching for:', query);
    // Implement your search logic here
  };

  return (
    <SearchBar
      onSearch={handleSearch}
      placeholder="Search tasks by title, description, or tags..."
    />
  );
};
```

## Functionality

The SearchBar component provides:
1. Real-time search with debouncing to prevent excessive API calls
2. Visual feedback with animated underline and gradient effects
3. Easy-to-use clear button to reset the search
4. Integration-ready with the TaskList component

## Integration

The component is designed to work seamlessly with the TaskList component and supports searching across:
- Task titles
- Task descriptions
- Task tags