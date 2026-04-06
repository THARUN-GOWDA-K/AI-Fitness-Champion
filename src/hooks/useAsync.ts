import { useState, useCallback, useEffect, useRef } from 'react';

interface UseAsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/**
 * Custom hook for async operations
 */
export const useAsync = <T,>(
  asyncFunction: () => Promise<T>,
  immediate: boolean = true
) => {
  const [state, setState] = useState<UseAsyncState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const fnRef = useRef(asyncFunction);

  // Update the ref when asyncFunction changes
  useEffect(() => {
    fnRef.current = asyncFunction;
  }, [asyncFunction]);

  const execute = useCallback(async () => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await fnRef.current();
      setState({ data: response, loading: false, error: null });
      return response;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'An error occurred';
      setState({ data: null, loading: false, error: errorMsg });
      throw error;
    }
  }, []);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate]);

  return {
    ...state,
    execute,
  };
};
