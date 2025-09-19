import { useEffect, useRef, useCallback } from "react";

export const useDebounce = (callback, delay = 500) => {
  const timeoutRef = useRef(null);
  const latestCallback = useRef(callback);

  // Keep the latest callback without recreating debounced fn
  useEffect(() => {
    latestCallback.current = callback;
  }, [callback]);

  // Clear pending timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const debounced = useCallback((...args) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      latestCallback.current(...args);
    }, delay);
  }, [delay]);

  return debounced; // <-- IMPORTANT
};
