
"use client";

import {
  useCallback,
  useMemo,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
} from "react";

const STORAGE_EVENT = "scholera-storage";

export function usePersistedState<T>(
  key: string,
  initialValue: T
): [T, Dispatch<SetStateAction<T>>] {
  const initialSerialized = useMemo(
    () => JSON.stringify(initialValue),
    [initialValue]
  );

  const subscribe = useCallback((callback: () => void) => {
    window.addEventListener("storage", callback);
    window.addEventListener(STORAGE_EVENT, callback);

    return () => {
      window.removeEventListener("storage", callback);
      window.removeEventListener(STORAGE_EVENT, callback);
    };
  }, []);

  const getSnapshot = useCallback(() => {
    try {
      return localStorage.getItem(key) ?? initialSerialized;
    } catch {
      return initialSerialized;
    }
  }, [key, initialSerialized]);

  const getServerSnapshot = useCallback(
    () => initialSerialized,
    [initialSerialized]
  );

  const storedValue = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const value = useMemo(
    () => JSON.parse(storedValue) as T,
    [storedValue]
  );

  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (nextValue) => {
      try {
        const currentValue = JSON.parse(
          localStorage.getItem(key) ?? initialSerialized
        ) as T;

        const resolvedValue =
          typeof nextValue === "function"
            ? (nextValue as (previous: T) => T)(currentValue)
            : nextValue;

        localStorage.setItem(key, JSON.stringify(resolvedValue));

        window.dispatchEvent(new Event(STORAGE_EVENT));
      } catch (error) {
        console.error(`Could not save ${key}:`, error);
      }
    },
    [key, initialSerialized]
  );

  return [value, setValue];
}
