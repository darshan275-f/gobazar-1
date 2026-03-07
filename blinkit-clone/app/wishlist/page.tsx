"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Heart, ShoppingBag, Trash2 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useWishlist } from "@/hooks/useWishlist"
import type { Product } from "@/types"
import Link from "next/link"

export default function WishlistPage() {
  const { user } = useAuth()
  const { wishlist, clearWishlist, isHydrated } = useWishlist()
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      try {
        if (!isHydrated || wishlist.length === 0) {
          setWishlistProducts([])
          setLoading(false)
          return
        }

        // Fetch all products
        const response = await fetch("/api/products")
        const data = await response.json()
        const allProducts = Array.isArray(data) ? data : (data.products || data.data || [])

        // Filter products that are in wishlist
        const filtered = allProducts.filter((product: Product) => wishlist.includes(product.id))
        setWishlistProducts(filtered)
      } catch (error) {
        console.error("Failed to fetch wishlist products:", error)
        setWishlistProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchWishlistProducts()
  }, [wishlist, isHydrated])

  const handleClearWishlist = () => {
    if (window.confirm("Are you sure you want to clear your entire wishlist?")) {
      clearWishlist()
    }
  }

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="bg-white rounded-lg p-4">
                  <div className="bg-gray-200 aspect-square rounded mb-3"></div>
                  <div className="bg-gray-200 h-4 rounded mb-2"></div>
                  <div className="bg-gray-200 h-3 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="bg-white rounded-lg p-4">
                  <div className="bg-gray-200 aspect-square rounded mb-3"></div>
                  <div className="bg-gray-200 h-4 rounded mb-2"></div>
                  <div className="bg-gray-200 h-3 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <Heart className="w-8 h-8 text-red-500 fill-red-500" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
              <p className="text-sm text-gray-600 mt-1">{wishlistProducts.length} item{wishlistProducts.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          {wishlistProducts.length > 0 && (
            <Button
              onClick={handleClearWishlist}
              variant="outline"
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8">Save items you love to buy them later.</p>
            <Link href="/">
              <Button size="lg" className="bg-green-600 hover:bg-green-700">
                <ShoppingBag className="w-5 h-5 mr-2" />
                Start Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">{wishlistProducts.length} items in your wishlist</p>
              <Button variant="outline" size="sm">
                Clear All
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
             {wishlistProducts.map((product) => (
  <ProductCard key={product.id} product={product} />
))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
