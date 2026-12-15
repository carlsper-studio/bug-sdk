export interface BugReport {
  release: string;
  createdAt: string;
  description: string;
  events: Array<{ time: string; kind: 'step' | 'error'; label: string }>;
}

export interface Reporter {
  step(label: string): void;
  listen(target?: EventTarget): () => void;
  report(description: string): BugReport;
  clear(): void;
}

export function createReporter(options?: { release?: string; limit?: number }): Reporter;
