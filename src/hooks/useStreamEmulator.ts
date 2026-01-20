import { useState, useCallback, useRef } from 'react';
import type { StreamEvent, StreamState, StreamStatus } from '../types/stream';

interface UseStreamEmulatorOptions {
  minDelay?: number;
  maxDelay?: number;
}

interface UseStreamEmulatorReturn {
  state: StreamState;
  play: (events: StreamEvent[]) => void;
  stop: () => void;
  reset: () => void;
}

const DEFAULT_MIN_DELAY = 50;
const DEFAULT_MAX_DELAY = 150;

export function useStreamEmulator(
  options: UseStreamEmulatorOptions = {}
): UseStreamEmulatorReturn {
  const { minDelay = DEFAULT_MIN_DELAY, maxDelay = DEFAULT_MAX_DELAY } = options;

  const [state, setState] = useState<StreamState>({
    status: 'idle',
    text: '',
    error: null,
  });

  const timeoutRef = useRef<number | null>(null);
  const isStoppedRef = useRef(false);

  const getRandomDelay = useCallback(() => {
    return Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
  }, [minDelay, maxDelay]);

  const stop = useCallback(() => {
    isStoppedRef.current = true;
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setState((prev) => ({
      ...prev,
      status: prev.status === 'streaming' ? 'idle' : prev.status,
    }));
  }, []);

  const reset = useCallback(() => {
    stop();
    setState({
      status: 'idle',
      text: '',
      error: null,
    });
  }, [stop]);

  const play = useCallback(
    (events: StreamEvent[]) => {
      reset();
      isStoppedRef.current = false;

      if (events.length === 0) {
        setState((prev) => ({ ...prev, status: 'done' }));
        return;
      }

      setState((prev) => ({ ...prev, status: 'streaming' }));

      let currentIndex = 0;
      let accumulatedText = '';

      const processNextEvent = () => {
        if (isStoppedRef.current || currentIndex >= events.length) {
          return;
        }

        const event = events[currentIndex];
        currentIndex++;

        let newStatus: StreamStatus = 'streaming';

        switch (event.event) {
          case 'token':
            accumulatedText += event.data.delta;
            break;
          case 'done':
            newStatus = 'done';
            break;
          case 'error':
            newStatus = 'error';
            setState({
              status: newStatus,
              text: accumulatedText,
              error: event.data.message,
            });
            return;
        }

        setState({
          status: newStatus,
          text: accumulatedText,
          error: null,
        });

        if (newStatus === 'streaming' && currentIndex < events.length) {
          timeoutRef.current = window.setTimeout(processNextEvent, getRandomDelay());
        }
      };

      processNextEvent();
    },
    [reset, getRandomDelay]
  );

  return { state, play, stop, reset };
}
