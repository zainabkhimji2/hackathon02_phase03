// lib/cacheManager.ts
// Cache management utilities for the Todo Web Application

// Cache configuration
interface CacheConfig {
  ttl: number; // Time to live in milliseconds
  maxSize?: number; // Maximum number of items to cache
}

// Default cache configurations for different types of data
const DEFAULT_CACHE_CONFIGS: Record<string, CacheConfig> = {
  tasks: { ttl: 60000, maxSize: 1000 }, // 1 minute for tasks (volatile data)
  user: { ttl: 300000, maxSize: 100 }, // 5 minutes for user data
  default: { ttl: 300000, maxSize: 1000 }, // 5 minutes default
};

// Cache entry interface
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

// Generic cache manager class
class CacheManager {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private config: Record<string, CacheConfig>;

  constructor(config: Record<string, CacheConfig> = {}) {
    this.config = { ...DEFAULT_CACHE_CONFIGS, ...config };
  }

  // Get an item from cache
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }

    // Check if the entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  // Set an item in cache
  set<T>(key: string, data: T, type: string = 'default'): void {
    const config = this.config[type] || this.config.default;
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl: config.ttl,
    };

    // If maxSize is configured, enforce it
    if (config.maxSize && this.cache.size >= config.maxSize) {
      // Remove oldest entries first (FIFO)
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, entry);
  }

  // Delete an item from cache
  delete(key: string): void {
    this.cache.delete(key);
  }

  // Clear all cache
  clear(): void {
    this.cache.clear();
  }

  // Invalidate cache entries that match a pattern
  invalidate(pattern: string): void {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  // Get cache statistics
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }

  // Get cache size
  size(): number {
    return this.cache.size;
  }

  // Check if a key exists in cache
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) {
      return false;
    }

    // Check if the entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }
}

// Create a singleton instance of the cache manager
const cacheManager = new CacheManager();

// Export the cache manager instance and utility functions
export { cacheManager, CacheManager, CacheConfig, DEFAULT_CACHE_CONFIGS };

// Hook for React components to access cache
export const useCache = () => {
  return {
    get: cacheManager.get.bind(cacheManager),
    set: cacheManager.set.bind(cacheManager),
    delete: cacheManager.delete.bind(cacheManager),
    clear: cacheManager.clear.bind(cacheManager),
    invalidate: cacheManager.invalidate.bind(cacheManager),
    getStats: cacheManager.getStats.bind(cacheManager),
    has: cacheManager.has.bind(cacheManager),
  };
};