'use client'

import React from 'react'
import { Heart } from 'lucide-react'
import { useWishlist } from '@/hooks/useWishlist'

interface WishlistButtonProps {
  productId: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function WishlistButton({ productId, className = '', size = 'md' }: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist, isHydrated } = useWishlist()
  const inWishlist = isInWishlist(productId)

  if (!isHydrated) {
    return null
  }

  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  }

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(productId)
  }

  return (
    <button
      onClick={handleClick}
      className={`transition-all duration-200 ease-in-out transform hover:scale-110 focus:outline-none ${className}`}
      title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart
        className={`${sizeClasses[size]} transition-colors duration-200 ${
          inWishlist
            ? 'fill-red-500 stroke-red-500'
            : 'stroke-gray-400 hover:stroke-red-500'
        }`}
      />
    </button>
  )
}
