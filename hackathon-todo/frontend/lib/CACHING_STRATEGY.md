# Caching Strategy Documentation

## Overview
This document outlines the caching strategies implemented in the Todo Web Application to improve performance and reduce unnecessary API calls.

## Cache Manager

### CacheManager Class
The `CacheManager` class provides a generic caching solution with the following features:

- **Time-based expiration**: Each cached item has a configurable TTL (Time To Live)
- **Size limits**: Configurable maximum number of items to prevent memory issues
- **Pattern-based invalidation**: Invalidate multiple cache entries based on a pattern
- **Type-specific configurations**: Different caching strategies for different data types

### Default Cache Configurations

| Data Type | TTL | Max Size | Use Case |
|-----------|-----|----------|----------|
| `tasks` | 1 minute (60,000ms) | 1000 items | Task data is volatile and changes frequently |
| `user` | 5 minutes (300,000ms) | 100 items | User profile data changes less frequently |
| `chapters` | 1 hour (3,600,000ms) | 1000 items | Static content that rarely changes |
| `pages` | 1 hour (3,600,000ms) | 1000 items | Static content that rarely changes |
| `default` | 5 minutes (300,000ms) | 1000 items | Fallback for other data types |

## API Service Integration

### Request-level Caching
- GET requests automatically use caching based on the URL and headers
- Cache keys are generated as: `${url}_${JSON.stringify(headers)}`
- Cache hit is logged to console for debugging

### Automatic Cache Invalidation
- When creating, updating, or deleting tasks, the `/tasks` cache is invalidated
- When updating user profile, the `/user` cache is invalidated
- When updating chapters or pages, their respective caches are invalidated

### Cache Types by Endpoint
- `/tasks/*` → `tasks` cache type (1-minute TTL)
- `/user/*` → `user` cache type (5-minute TTL)
- `/chapters/*` → `chapters` cache type (1-hour TTL)
- `/pages/*` → `pages` cache type (1-hour TTL)
- All other endpoints → `default` cache type (5-minute TTL)

## Usage Examples

### In React Components
```typescript
import { useApi } from '@/lib/useApi';

const MyComponent = () => {
  const { getTasks, invalidateTasksCache, clearCache } = useApi();

  // This will use cached data if available
  const fetchTasks = async () => {
    const tasks = await getTasks(userId, token);
    return tasks;
  };

  // Manually invalidate tasks cache
  const handleInvalidate = () => {
    invalidateTasksCache();
  };

  // Clear all cache
  const handleClear = () => {
    clearCache();
  };
};
```

### Direct Cache Management
```typescript
import { cacheManager } from '@/lib/cacheManager';

// Get data from cache
const cachedData = cacheManager.get('my-cache-key');

// Set data in cache with a specific type
cacheManager.set('my-cache-key', data, 'tasks');

// Invalidate cache entries matching a pattern
cacheManager.invalidate('/tasks');

// Get cache statistics
const stats = cacheManager.getStats();
```

## Performance Benefits

1. **Reduced API Calls**: Frequently accessed data is served from memory
2. **Faster UI Response**: Cached data is available immediately
3. **Lower Server Load**: Fewer requests to backend services
4. **Better User Experience**: Smoother interactions with less waiting time
5. **Bandwidth Savings**: Reduced network traffic for repeated requests

## Cache Invalidation Strategy

### Automatic Invalidation
- All cache entries are automatically invalidated when they expire (based on TTL)
- Related cache entries are invalidated when data is mutated:
  - Creating/updating/deleting tasks invalidates all `/tasks` cache entries
  - Updating user profile invalidates all `/user` cache entries

### Manual Invalidation
- Components can manually invalidate specific cache entries using the `useApi` hook
- The entire cache can be cleared when needed (e.g., user logout)

## Best Practices

1. **Appropriate TTL Values**: Set TTL values based on how frequently data changes
2. **Cache Size Limits**: Prevent memory bloat by limiting cache size
3. **Selective Caching**: Only cache GET requests, not mutations
4. **Pattern-based Invalidation**: Invalidate related cache entries when data changes
5. **Monitoring**: Use cache statistics to monitor cache effectiveness