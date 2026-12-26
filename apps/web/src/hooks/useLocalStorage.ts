import { useEffect, useState } from 'react'

/**
 * useState that survives a page reload.
 *
 * A "custom hook" is just a function whose name starts with `use` and that
 * calls other hooks. It lets several components share the same logic
 * (here: read once from localStorage, write back on every change).
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  // Lazy initializer: the function runs only on the first render,
  // so we don't parse localStorage on every re-render.
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? (JSON.parse(stored) as T) : initialValue
    } catch {
      return initialValue // private mode or corrupted JSON: fall back safely
    }
  })

  // Side effect: after React updates the state, mirror it into localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or blocked: the app still works for this session */
    }
  }, [key, value])

  return [value, setValue] as const
}
