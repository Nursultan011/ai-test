export type StreamStatus = 'idle' | 'streaming' | 'done' | 'error';

export type StreamEvent =
  | { event: 'token'; data: { delta: string } }
  | { event: 'done'; data: unknown }
  | { event: 'error'; data: { message: string } };

export interface StreamState {
  status: StreamStatus;
  text: string;
  error: string | null;
}
