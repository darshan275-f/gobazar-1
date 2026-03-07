'use client'

import { useState, useEffect, useCallback } from 'react'

const WISHLIST_KEY = 'wishlist'

export function useWishlist() {
  const [wishlist, setWishlist] = useState<string[]>([])
  const [isHydrated, setIsHydrated] = useState(false)

  // Load wishlist from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(WISHLIST_KEY)
    const items = stored ? JSON.parse(stored) : []
    setWishlist(items)
    setIsHydrated(true)
  }, [])

  // Save wishlist to localStorage whenever it changes
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist))
    }
  }, [wishlist, isHydrated])

  const isInWishlist = useCallback((productId: string) => {
    return wishlist.includes(productId)
  }, [wishlist])

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId)
      } else {
        return [...prev, productId]
      }
    })
  }, [])

  const addToWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      if (!prev.includes(productId)) {
        return [...prev, productId]
      }
      return prev
    })
  }, [])

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlist((prev) => prev.filter((id) => id !== productId))
  }, [])

  const clearWishlist = useCallback(() => {
    setWishlist([])
  }, [])

  return {
    wishlist,
    isInWishlist,
    toggleWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    isHydrated,
  }
}
