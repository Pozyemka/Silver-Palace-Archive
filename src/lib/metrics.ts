import vercelFunctions from '@vercel/functions';

type MetricFn = (name: string, value: number, attributes?: Record<string, string>) => void;

const rawMetric = (vercelFunctions as unknown as { metric?: MetricFn })?.metric;

export function emitMetric(name: string, value: number, attributes?: Record<string, string>): void {
  try {
    if (typeof rawMetric === 'function') {
      rawMetric(name, value, attributes);
    }
  } catch {
    // Safe no-op when runtime does not support Custom Metrics
  }
}
