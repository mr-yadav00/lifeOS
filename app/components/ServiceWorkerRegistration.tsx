'use client'

import { useEffect } from 'react'

export function ServiceWorkerRegistration() {
  useEffect(() => {
    // Only register in production or if you want dev testing
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return

    const registerSW = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        })
        console.log('[LifeOS] SW registered:', registration.scope)
      } catch (error) {
        // SW failure must never break the app
        console.warn('[LifeOS] SW registration failed:', error)
      }
    }

    // Register after page load to not block critical path
    if (document.readyState === 'complete') {
      registerSW()
    } else {
      window.addEventListener('load', registerSW)
      return () => window.removeEventListener('load', registerSW)
    }
  }, [])

  // Renders nothing — side-effect only
  return null
}
