"use client"

import { useState, useEffect, useMemo } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Loader2, Package, Search, X } from "lucide-react"
import type { Product } from "@/types"

interface SearchFilters {
  query: string
  categoryId: string
  sortBy: string
}

interface ActiveFilters {
  priceRanges: string[] // "under50", "50to100", "above100"
  brands: string[]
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
    const nameMatch = product.name.toLowerCase().includes(query)
    const brandMatch = product.brand.toLowerCase().includes(query)
    const tagsMatch = product.tags?.some((tag) =>
      tag.toLowerCase().includes(query)
    )
    const unitMatch = product.unit.toLowerCase().includes(query)

    return nameMatch || brandMatch || tagsMatch || unitMatch
  })
}

/**
 * Filter products by price ranges
 * priceRanges: array of "under50", "50to100", "above100"
 */
function filterProductsByPriceRanges(
  products: Product[],
  priceRanges: string[]
): Product[] {
  if (!priceRanges.length) {
    return products
  }

  return products.filter((product) => {
    const price = product.price ?? 0

    return priceRanges.some((range) => {
      if (range === "under50") return price < 50
      if (range === "50to100") return price >= 50 && price <= 100
      if (range === "above100") return price > 100
      return false
    })
  })
}

/**
 * Filter products by selected brands
 */
function filterProductsByBrands(
  products: Product[],
  brands: string[]
): Product[] {
  if (!brands.length) {
    return products
  }

  return products.filter((product) =>
    brands.includes(product.brand.toLowerCase())
  )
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
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([])
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(true)

  const [filters, setFilters] = useState<SearchFilters>({
    query,
    categoryId: "",
    sortBy: "relevance",
  })

  // Extract unique brands from all products
  const uniqueBrands = useMemo(() => {
    if (!allProducts.length) return []
    const brands = [...new Set(allProducts.map((p) => p.brand.toLowerCase()))].sort()
    return brands
  }, [allProducts])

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

    // Step 2: Filter by price ranges
    filtered = filterProductsByPriceRanges(filtered, selectedPriceRanges)
    console.log(
      `💰 After price filter [${selectedPriceRanges.join(", ") || "none"}]: ${filtered.length} products`
    )

    // Step 3: Filter by brands
    filtered = filterProductsByBrands(filtered, selectedBrands)
    console.log(
      `🏷️  After brand filter [${selectedBrands.join(", ") || "none"}]: ${filtered.length} products`
    )

    // Step 4: Sort
    filtered = sortProducts(filtered, filters.sortBy)

    setDisplayedProducts(filtered)
  }, [filters, allProducts, selectedPriceRanges, selectedBrands])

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

  const handlePriceRangeChange = (range: string) => {
    setSelectedPriceRanges((prev) =>
      prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range]
    )
  }

  const handleBrandChange = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    )
  }

  const clearFilters = () => {
    setSearchInput("")
    setSelectedPriceRanges([])
    setSelectedBrands([])
    setFilters({
      query: "",
      categoryId: "",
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

  const hasActiveFilters =
    filters.query || selectedPriceRanges.length > 0 || selectedBrands.length > 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const newQuery = searchInput.trim()
              setFilters((prev) => ({
                ...prev,
                query: newQuery,
              }))
              if (newQuery) {
                router.push(`/search?q=${encodeURIComponent(newQuery)}`)
              } else {
                router.push("/search")
              }
            }}
          >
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

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg p-6 sticky top-20 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">Filters</h2>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-xs text-red-600 hover:text-red-700 font-semibold"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Price Range Filters */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                  Price Range
                </h3>
                <div className="space-y-2">
                  {[
                    { id: "under50", label: "Under ₹50", icon: "📍" },
                    { id: "50to100", label: "₹50 - ₹100", icon: "📍" },
                    {
                      id: "above100",
                      label: "Above ₹100",
                      icon: "📍",
                    },
                  ].map(({ id, label }) => (
                    <label
                      key={id}
                      className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded transition"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPriceRanges.includes(id)}
                        onChange={() => handlePriceRangeChange(id)}
                        className="w-4 h-4 text-green-600 rounded focus:ring-2 focus:ring-green-500"
                      />
                      <span className="text-sm text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Brand Filters */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                  Brand ({selectedBrands.length})
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {uniqueBrands.map((brand) => (
                    <label
                      key={brand}
                      className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded transition"
                    >
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand)}
                        onChange={() => handleBrandChange(brand)}
                        className="w-4 h-4 text-green-600 rounded focus:ring-2 focus:ring-green-500"
                      />
                      <span className="text-sm text-gray-700 capitalize">
                        {brand}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Results Header with Sort */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {filters.query
                      ? `Search Results for "${filters.query}"`
                      : "All Products"}
                  </h1>
                  <p className="text-gray-600 mt-1">
                    {displayedProducts.length}{" "}
                    {displayedProducts.length === 1 ? "product" : "products"} found
                  </p>
                </div>
              </div>

              {/* Sort Controls */}
              <div className="flex gap-2">
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                >
                  <option value="relevance">Most Relevant</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest</option>
                </select>
              </div>

              {/* Active Filters Display */}
              {hasActiveFilters && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedPriceRanges.map((range) => {
                    const labels: { [key: string]: string } = {
                      under50: "Under ₹50",
                      "50to100": "₹50 - ₹100",
                      above100: "Above ₹100",
                    }
                    return (
                      <div
                        key={range}
                        className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium"
                      >
                        {labels[range]}
                        <button
                          onClick={() => handlePriceRangeChange(range)}
                          className="ml-1 hover:text-green-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )
                  })}
                  {selectedBrands.map((brand) => (
                    <div
                      key={brand}
                      className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium capitalize"
                    >
                      {brand}
                      <button
                        onClick={() => handleBrandChange(brand)}
                        className="ml-1 hover:text-blue-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Products Grid */}
            {displayedProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-lg">
                <Package className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  No products found
                </h2>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  {filters.query
                    ? `No products match your search for "${filters.query}". Try adjusting your search terms or filters.`
                    : selectedPriceRanges.length > 0 || selectedBrands.length > 0
                      ? "No products match your selected filters. Try adjusting your criteria."
                      : "No products available at the moment."}
                </p>
                <Button
                  onClick={clearFilters}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Browse All Products
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
