/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js'
import { useSyncExternalStore } from 'react'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const accounts = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null
let token = ''
const listeners = new Set<() => void>()
accounts?.auth.onAuthStateChange((_event, session) => {
  token = session?.access_token ?? ''
  listeners.forEach(listener => listener())
})
export function useAccountToken() {
  return useSyncExternalStore(subscribe, () => token)
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
