import { useCallback, useRef } from 'react';

export const useDebouncedCallback = <T extends unknown[]>(callback: (...args: T) => void, delay = 400) => {
  const timeout = useRef<number | undefined>(undefined);
  return useCallback((...args: T) => {
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => callback(...args), delay);
  }, [callback, delay]);
};
