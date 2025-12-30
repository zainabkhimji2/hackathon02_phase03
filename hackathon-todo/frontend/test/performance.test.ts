// performance.test.ts
// Performance testing utilities for the Todo Web Application

export class PerformanceTester {
  // Measure function execution time
  static async measureFunction<T>(fn: () => T | Promise<T>, name: string): Promise<number> {
    const start = performance.now();
    const result = await Promise.resolve(fn());
    const end = performance.now();
    const duration = end - start;

    console.log(`${name} took ${duration.toFixed(2)} milliseconds`);
    return duration;
  }

  // Measure API call performance
  static async measureApiCall<T>(
    apiCall: () => Promise<T>,
    endpoint: string
  ): Promise<{ duration: number; data: T }> {
    const start = performance.now();
    const data = await apiCall();
    const end = performance.now();
    const duration = end - start;

    console.log(`API call to ${endpoint} took ${duration.toFixed(2)} milliseconds`);
    return { duration, data };
  }

  // Measure rendering performance
  static measureRenderTime(
    renderFn: () => void,
    componentName: string
  ): { duration: number; start: number; end: number } {
    const start = performance.now();
    renderFn();
    const end = performance.now();
    const duration = end - start;

    console.log(`${componentName} render took ${duration.toFixed(2)} milliseconds`);
    return { duration, start, end };
  }

  // Check memory usage (if available)
  static getMemoryInfo(): {
    used: number;
    total: number;
    jsHeapSizeLimit: number;
  } | null {
    if (typeof performance !== 'undefined' && (performance as any).memory) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
      };
    }
    return null;
  }

  // Measure Largest Contentful Paint (LCP)
  static measureLCP(): Promise<number> {
    return new Promise((resolve) => {
      new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (lastEntry) {
          console.log(`LCP: ${lastEntry.startTime.toFixed(2)} milliseconds`);
          resolve(lastEntry.startTime);
        }
      }).observe({ entryTypes: ['largest-contentful-paint'] });
    });
  }

  // Measure First Input Delay (FID)
  static measureFID(): Promise<number> {
    return new Promise((resolve) => {
      new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const firstEntry = entries[0];
        if (firstEntry) {
          console.log(`FID: ${firstEntry.processingStart - firstEntry.startTime} milliseconds`);
          resolve(firstEntry.processingStart - firstEntry.startTime);
        }
      }).observe({ entryTypes: ['first-input'] });
    });
  }

  // Measure Cumulative Layout Shift (CLS)
  static measureCLS(): Promise<number> {
    return new Promise((resolve) => {
      let clsValue = 0;
      new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        for (const entry of entries) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }
        console.log(`Current CLS: ${clsValue.toFixed(3)}`);
      }).observe({ entryTypes: ['layout-shift'] });

      // Resolve after 5 seconds to get a reasonable measurement
      setTimeout(() => resolve(clsValue), 5000);
    });
  }

  // Performance metrics collection
  static async collectMetrics(): Promise<{
    lcp: number | null;
    fid: number | null;
    cls: number | null;
    memory: ReturnType<typeof PerformanceTester.getMemoryInfo>;
  }> {
    const metrics: {
      lcp: number | null;
      fid: number | null;
      cls: number | null;
      memory: ReturnType<typeof PerformanceTester.getMemoryInfo>;
    } = {
      lcp: null,
      fid: null,
      cls: null,
      memory: this.getMemoryInfo(),
    };

    try {
      // Measure LCP
      metrics.lcp = await Promise.race([
        this.measureLCP(),
        new Promise<number>((_) => setTimeout(() => 0, 10000)), // Timeout after 10 seconds
      ]);
    } catch (e) {
      console.warn('Could not measure LCP:', e);
    }

    try {
      // Measure FID
      metrics.fid = await Promise.race([
        this.measureFID(),
        new Promise<number>((_) => setTimeout(() => 0, 10000)), // Timeout after 10 seconds
      ]);
    } catch (e) {
      console.warn('Could not measure FID:', e);
    }

    try {
      // Measure CLS
      metrics.cls = await Promise.race([
        this.measureCLS(),
        new Promise<number>((_) => setTimeout(() => 0, 10000)), // Timeout after 10 seconds
      ]);
    } catch (e) {
      console.warn('Could not measure CLS:', e);
    }

    return metrics;
  }

  // Run comprehensive performance test
  static async runComprehensiveTest(): Promise<void> {
    console.group('Performance Test Results');

    // Collect core web vitals
    const metrics = await this.collectMetrics();
    console.log('Core Web Vitals:');
    console.log(`  LCP: ${metrics.lcp !== null ? metrics.lcp.toFixed(2) + 'ms' : 'Not measured'}`);
    console.log(`  FID: ${metrics.fid !== null ? metrics.fid.toFixed(2) + 'ms' : 'Not measured'}`);
    console.log(`  CLS: ${metrics.cls !== null ? metrics.cls.toFixed(3) : 'Not measured'}`);

    // Memory info
    if (metrics.memory) {
      console.log('Memory Usage:');
      console.log(`  Used: ${(metrics.memory.used / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  Total: ${(metrics.memory.total / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  Limit: ${(metrics.memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)} MB`);
    }

    console.groupEnd();
  }
}

// Run performance test when module is loaded in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // Defer the test to allow the page to fully load
  if (document.readyState === 'loading') {
    window.addEventListener('load', () => {
      setTimeout(() => PerformanceTester.runComprehensiveTest(), 1000);
    });
  } else {
    setTimeout(() => PerformanceTester.runComprehensiveTest(), 1000);
  }
}

export default PerformanceTester;