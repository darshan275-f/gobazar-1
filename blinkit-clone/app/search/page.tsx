"use client"

import { useState, useEffect, useMemo } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Loader2, Package, Search } from "lucide-react"
import type { Product } from "@/types"

interface SearchFilters {
  query: string
  categoryId: string
  minPrice: string
  maxPrice: string
  sortBy: string
}

/**
 * Client-side search filter function
 * Performs case-insensitive partial matching across product name, brand, and tags
 */
function filterProductsBySearch(products: Product[], searchQuery: string): Product[] {
  if (!searchQuery.trim()) {
    return products
  }

  const query = searchQuery.toLowerCase().trim()

  return products.filter((product) => {
    // Search in product name
    const nameMatch = product.name.toLowerCase().includes(query)

    // Search in brand
    const brandMatch = product.brand.toLowerCase().includes(query)

    // Search in tags if available
    const tagsMatch = product.tags?.some((tag) =>
      tag.toLowerCase().includes(query)
    )

    // Search in unit (for things like "500g", "1L", etc.)
    const unitMatch = product.unit.toLowerCase().includes(query)

    return nameMatch || brandMatch || tagsMatch || unitMatch
  })
}

/**
 * Filter products by price range
 */
function filterProductsByPrice(
  products: Product[],
  minPrice: string,
  maxPrice: string
): Product[] {
  const min = minPrice ? parseFloat(minPrice) : 0
  const max = maxPrice ? parseFloat(maxPrice) : Infinity

  return products.filter((product) => {
    const price = product.price || 0
    return price >= min && price <= max
  })
}

/**
 * Sort products
 */
function sortProducts(
  products: Product[],
  sortBy: string
): Product[] {
  const sorted = [...products]

  switch (sortBy) {
    case "price-asc":
      return sorted.sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
    case "price-desc":
      return sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0))
    case "rating":
      return sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    case "newest":
      return sorted.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime()
        const dateB = new Date(b.createdAt || 0).getTime()
        return dateB - dateA
      })
    case "relevance":
    default:
      return sorted
  }
}

export default function SearchPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const query = searchParams.get("q") || ""

  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState(query)
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([])

  const [filters, setFilters] = useState<SearchFilters>({
    query,
    categoryId: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "relevance",
  })

  // Fetch all products on mount
  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/products")
        if (!response.ok) throw new Error("Failed to fetch products")

        const data = await response.json()
        const products = Array.isArray(data)
          ? data
          : data.products || data.data || []

        console.log(`📦 Fetched ${products.length} products`)
        setAllProducts(products)
      } catch (error) {
        console.error("Error fetching products:", error)
        setAllProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchAllProducts()
  }, [])

  // Apply filters and sorting whenever filters or allProducts change
  useEffect(() => {
    if (!allProducts.length) {
      setDisplayedProducts([])
      return
    }

    // Step 1: Filter by search query
    let filtered = filterProductsBySearch(allProducts, filters.query)
    console.log(
      `🔍 After search filter for "${filters.query}": ${filtered.length} products`
    )

    // Step 2: Filter by price range
    filtered = filterProductsByPrice(filtered, filters.minPrice, filters.maxPrice)
    console.log(
      `💰 After price filter ($${filters.minPrice}-$${filters.maxPrice}): ${filtered.length} products`
    )

    // Step 3: Sort
    filtered = sortProducts(filtered, filters.sortBy)

    setDisplayedProducts(filtered)
  }, [filters, allProducts])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const newQuery = searchInput.trim()

    setFilters((prev) => ({
      ...prev,
      query: newQuery,
    }))

    // Update URL
    if (newQuery) {
      router.push(`/search?q=${encodeURIComponent(newQuery)}`)
    } else {
      router.push("/search")
    }
  }

  const handleSortChange = (newSort: string) => {
    setFilters((prev) => ({
      ...prev,
      sortBy: newSort,
    }))
  }

  const handlePriceFilter = (minPrice: string, maxPrice: string) => {
    setFilters((prev) => ({
      ...prev,
      minPrice,
      maxPrice,
    }))
  }

  const clearFilters = () => {
    setSearchInput("")
    setFilters({
      query: "",
      categoryId: "",
      minPrice: "",
      maxPrice: "",
      sortBy: "relevance",
    })
    router.push("/search")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-8">
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-green-600 mb-4" />
            <p className="text-gray-600">Loading products...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <form onSubmit={handleSearch}>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder='Search for products... (e.g., "Lays", "Milk", "Rice")'
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                />
              </div>
              <Button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-6"
              >
                Search
              </Button>
            </div>
          </form>
        </div>

        {/* Results Header with Filters */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {filters.query
                  ? `Search Results for "${filters.query}"`
                  : "All Products"}
              </h1>
              <p className="text-gray-600 mt-1">
                {displayedProducts.length} {displayedProducts.length === 1 ? "product" : "products"} found
              </p>
            </div>
            {(filters.query || filters.minPrice || filters.maxPrice) && (
              <Button
                onClick={clearFilters}
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                Clear Filters
              </Button>
            )}
          </div>

          {/* Sort Controls */}
          <div className="flex flex-wrap gap-2">
            <select
              value={filters.sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="relevance">Most Relevant</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>

            {/* Price Range Filter */}
            <div className="flex gap-1 items-center">
              <input
                type="number"
                placeholder="Min Price"
                value={filters.minPrice}
                onChange={(e) =>
                  handlePriceFilter(e.target.value, filters.maxPrice)
                }
                className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <span className="text-gray-500">-</span>
              <input
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice}
                onChange={(e) =>
                  handlePriceFilter(filters.minPrice, e.target.value)
                }
                className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {displayedProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Package className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              No products found
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              {filters.query
                ? `No products match your search for "${filters.query}". Try adjusting your search terms or filters.`
                : "No products available at the moment."}
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button
                onClick={clearFilters}
                className="bg-green-600 hover:bg-green-700"
              >
                Browse All Products
              </Button>
              {filters.query && (
                <Button
                  onClick={() => {
                    setSearchInput("")
                    setFilters((prev) => ({ ...prev, query: "" }))
                    router.push("/search")
                  }}
                  variant="outline"
                >
                  Clear Search
                </Button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
