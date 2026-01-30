import { useEffect, useRef } from "react"

type CallbackType = () => void;

/**
 * Hook that calls a callback periodically
 *
 * @param callback The callback to be called
 * @param interval The interval between callbacks, in milliseconds
 */
export const useInterval: (callback: () => void, interval: number) => void = (
  callback,
  interval,
) => {
  const callbackRef = useRef<CallbackType | null>(null)
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    function cb() {
      callbackRef.current && callbackRef.current()
    }
    const id = setInterval(cb, interval)
    return () => clearInterval(id)
  }, [interval])
}