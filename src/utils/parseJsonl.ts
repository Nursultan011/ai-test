import type { StreamEvent } from '../types/stream';

export function parseJsonlFile(content: string): StreamEvent[] {
  const lines = content.split('\n').filter((line) => line.trim() !== '');
  const events: StreamEvent[] = [];

  for (const line of lines) {
    try {
      const parsed = JSON.parse(line) as StreamEvent;
      events.push(parsed);
    } catch {
      console.warn('Failed to parse JSONL line:', line);
    }
  }

  return events;
}
