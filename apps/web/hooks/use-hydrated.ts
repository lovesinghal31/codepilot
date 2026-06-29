"use client"

import { useSyncExternalStore } from "react"

const subscribe = (): (() => void) => {
  // No external store to subscribe to.
  return unsubscribe
}

const unsubscribe = (): void => {
  // Intentionally a no-op.
}

const getSnapshot = (): true => true
const getServerSnapshot = (): false => false

export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
