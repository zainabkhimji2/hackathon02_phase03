// browserCompatibility.test.ts
// Basic browser compatibility tests for the Todo Web Application

// Test utility for browser compatibility
export class BrowserCompatibilityTester {
  // Check if required APIs are supported
  static checkApiSupport(): Record<string, boolean> {
    return {
      fetch: typeof fetch !== 'undefined',
      promises: typeof Promise !== 'undefined',
      asyncAwait: this.testAsyncAwait(),
      localStorage: typeof localStorage !== 'undefined',
      sessionStorage: typeof sessionStorage !== 'undefined',
      webAnimations: typeof Element !== 'undefined' && 'animate' in Element.prototype,
      intersectionObserver: typeof IntersectionObserver !== 'undefined',
      resizeObserver: typeof ResizeObserver !== 'undefined',
      cssVariables: this.testCssVariables(),
      flexbox: this.testFlexbox(),
      grid: this.testGrid(),
    };
  }

  // Test async/await support
  private static testAsyncAwait(): boolean {
    try {
      // Try to create a function with async/await syntax
      new Function('return (async function() {})()');
      return true;
    } catch (e) {
      return false;
    }
  }

  // Test CSS variables support
  private static testCssVariables(): boolean {
    if (typeof window === 'undefined' || !window.CSS || !window.CSS.supports) {
      return false;
    }
    return window.CSS.supports('color', 'var(--fake-var, red)');
  }

  // Test Flexbox support
  private static testFlexbox(): boolean {
    if (typeof window === 'undefined') return false;

    const testEl = document.createElement('div');
    testEl.style.display = 'flex';
    return testEl.style.display === 'flex';
  }

  // Test Grid support
  private static testGrid(): boolean {
    if (typeof window === 'undefined') return false;

    const testEl = document.createElement('div');
    testEl.style.display = 'grid';
    return testEl.style.display === 'grid';
  }

  // Check browser information
  static getBrowserInfo(): {
    name: string;
    version: string;
    os: string;
    isMobile: boolean;
  } {
    if (typeof navigator === 'undefined') {
      return {
        name: 'Unknown',
        version: 'Unknown',
        os: 'Unknown',
        isMobile: false,
      };
    }

    const userAgent = navigator.userAgent;
    let name = 'Unknown';
    let version = 'Unknown';
    let os = 'Unknown';
    let isMobile = false;

    // Detect OS
    if (userAgent.indexOf('Win') !== -1) os = 'Windows';
    else if (userAgent.indexOf('Mac') !== -1) os = 'MacOS';
    else if (userAgent.indexOf('Linux') !== -1) os = 'Linux';
    else if (userAgent.indexOf('Android') !== -1) {
      os = 'Android';
      isMobile = true;
    } else if (userAgent.indexOf('like Mac') !== -1) {
      os = 'iOS';
      isMobile = true;
    }

    // Detect browser
    if (userAgent.indexOf('Chrome') !== -1 && userAgent.indexOf('Edg') === -1) {
      name = 'Chrome';
      version = userAgent.match(/Chrome\/(\d+\.\d+)/)?.[1] || 'Unknown';
    } else if (userAgent.indexOf('Edg') !== -1) {
      name = 'Edge';
      version = userAgent.match(/Edg\/(\d+\.\d+)/)?.[1] || 'Unknown';
    } else if (userAgent.indexOf('Firefox') !== -1) {
      name = 'Firefox';
      version = userAgent.match(/Firefox\/(\d+\.\d+)/)?.[1] || 'Unknown';
    } else if (userAgent.indexOf('Safari') !== -1 && userAgent.indexOf('Chrome') === -1) {
      name = 'Safari';
      version = userAgent.match(/Version\/(\d+\.\d+)/)?.[1] || 'Unknown';
    }

    // Detect mobile devices
    isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);

    return { name, version, os, isMobile };
  }

  // Check feature support and return compatibility report
  static getCompatibilityReport(): {
    browserInfo: ReturnType<typeof BrowserCompatibilityTester.getBrowserInfo>;
    apiSupport: ReturnType<typeof BrowserCompatibilityTester.checkApiSupport>;
    isCompatible: boolean;
  } {
    const browserInfo = this.getBrowserInfo();
    const apiSupport = this.checkApiSupport();

    // Determine if the browser is compatible based on critical features
    const isCompatible =
      apiSupport.fetch &&
      apiSupport.promises &&
      apiSupport.asyncAwait &&
      apiSupport.webAnimations &&
      apiSupport.cssVariables;

    return {
      browserInfo,
      apiSupport,
      isCompatible,
    };
  }

  // Log compatibility report to console
  static logCompatibilityReport(): void {
    const report = this.getCompatibilityReport();

    console.group('Browser Compatibility Report');
    console.log('Browser:', report.browserInfo);
    console.log('API Support:', report.apiSupport);
    console.log('Is Compatible:', report.isCompatible);

    if (!report.isCompatible) {
      console.warn('Browser may not fully support all application features');
      const missingFeatures = Object.entries(report.apiSupport)
        .filter(([_, supported]) => !supported)
        .map(([feature]) => feature);
      console.warn('Missing features:', missingFeatures);
    }

    console.groupEnd();
  }
}

// Run compatibility check when module is loaded
if (typeof window !== 'undefined') {
  // Defer the check to allow DOM to be ready
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => {
      BrowserCompatibilityTester.logCompatibilityReport();
    });
  } else {
    BrowserCompatibilityTester.logCompatibilityReport();
  }
}

// Export for use in other tests
export default BrowserCompatibilityTester;