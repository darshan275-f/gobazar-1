"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Header } from "@/components/header"
import { ProductCard } from "@/components/product-card"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { ChevronRight, Filter, SlidersHorizontal, Loader2, X } from "lucide-react"
import type { Category, SubCategory, Product } from "@/types"

/**
 * Filter products by price ranges
 */
function filterProductsByPriceRanges(
  products: Product[],
  priceRanges: string[]
): Product[] {
  if (!priceRanges.length) return products

  return products.filter((product) => {
    const price = Number(product.price) || 0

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
   case "price-low":
  return sorted.sort(
    (a, b) => (Number(a.price) || 0) - (Number(b.price) || 0)
  )

case "price-high":
  return sorted.sort(
    (a, b) => (Number(b.price) || 0) - (Number(a.price) || 0)
  )
    case "rating":
      return sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    case "popularity":
    default:
      return sorted
  }
}

export default function CategoryClient({ category: initialCategory }: { category: Category | null }) {
    const params = useParams()
    const searchParams = useSearchParams()
    const router = useRouter()
    const [category, setCategory] = useState<Category | null>(initialCategory)
    const [subcategories, setSubcategories] = useState<SubCategory[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(!initialCategory)
    const [loadingMore, setLoadingMore] = useState(false)
    const [sortBy, setSortBy] = useState("popularity")
    const [showFilters, setShowFilters] = useState(false)
    const [activeSubcategory, setActiveSubcategory] = useState<string>("")
    const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([])
    const [selectedBrands, setSelectedBrands] = useState<string[]>([])

    // Pagination state
    const [page, setPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const LIMIT = 20

    // Extract unique brands from all products
    const uniqueBrands = useMemo(() => {
      if (!products.length) return []
      const brands = [...new Set(products.map((p) => p.brand.toLowerCase()))].sort()
      return brands
    }, [products])

    // Apply filters to products
    const filteredProducts = useMemo(() => {
      let filtered = [...products]

      // Apply price range filters
      filtered = filterProductsByPriceRanges(filtered, selectedPriceRanges)
      console.log(
        `💰 After price filter [${selectedPriceRanges.join(", ") || "none"}]: ${filtered.length} products`
      )

      // Apply brand filters
      filtered = filterProductsByBrands(filtered, selectedBrands)
      console.log(
        `🏷️ After brand filter [${selectedBrands.join(", ") || "none"}]: ${filtered.length} products`
      )

      // Apply sorting
      filtered = sortProducts(filtered, sortBy)

      return filtered
    }, [products, selectedPriceRanges, selectedBrands, sortBy])

    // Fetch category and subcategories initially
    useEffect(() => {
        const fetchCategoryData = async () => {
            try {
                if (!initialCategory) {
                    setLoading(true)
                    // Fetch category details if not provided
                    const categoriesResponse = await fetch("/api/categories")
                    const categoriesResult = await categoriesResponse.json()
                    const categories = categoriesResult.data || categoriesResult
                    const currentCategory = Array.isArray(categories) ? categories.find((cat: Category) => cat.slug === params.slug) : null
                    setCategory(currentCategory)
                }

                if (category || initialCategory) {
                    const currentCat = category || initialCategory
                    // Fetch subcategories
                    const subcategoriesResponse = await fetch("/api/subcategories")
                    const subcategoriesResult = await subcategoriesResponse.json()
                    const allSubcategories = subcategoriesResult.data || subcategoriesResult
                    const categorySubcategories = Array.isArray(allSubcategories) ? allSubcategories.filter(
                        (sub: SubCategory) => sub.categoryId === currentCat?.id,
                    ) : []
                    setSubcategories(categorySubcategories)

                    // Set active subcategory from URL or default to first
                    const subParam = searchParams.get("sub")
                    const activeSubcat = subParam
                        ? categorySubcategories.find((sub: SubCategory) => sub.slug === subParam)?.id || ""
                        : ""
                    setActiveSubcategory(activeSubcat)
                }
            } catch (error) {
                console.error("Failed to fetch category data:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchCategoryData()
    }, [params.slug, initialCategory])

    // Fetch products when category, subcategory, or page changes
    const fetchProducts = useCallback(async (isLoadMore = false) => {
        if (!category) return

        try {
            if (isLoadMore) {
                setLoadingMore(true)
            } else {
                setLoading(true)
            }

            const queryParams = new URLSearchParams()
            queryParams.append('category', category.id)

            if (activeSubcategory) {
                queryParams.append('subcategory', activeSubcategory)
            }

            queryParams.append('page', isLoadMore ? (page + 1).toString() : '1')
            queryParams.append('limit', LIMIT.toString())
            // NOTE: sortBy is NOT sent to API - sorting done on frontend

            const response = await fetch(`/api/products?${queryParams.toString()}`)
            const data = await response.json()
            const newProducts = data.products || data.data || []

            if (isLoadMore) {
                setProducts(prev => [...prev, ...newProducts])
                setPage(prev => prev + 1)
            } else {
                setProducts(newProducts)
                setPage(1)
            }

            setHasMore(newProducts.length === LIMIT)
        } catch (error) {
            console.error("Failed to fetch products:", error)
        } finally {
            setLoading(false)
            setLoadingMore(false)
        }
    }, [category, activeSubcategory, subcategories, page])

    // Trigger fetch when category or subcategory changes (NOT on sortBy change)
    useEffect(() => {
        if (category) {
            fetchProducts(false)
        }
    }, [category, activeSubcategory])

    // Handle subcategory change from URL
    useEffect(() => {
        const subParam = searchParams.get("sub")
        if (subcategories.length > 0) {
            const activeSubcat = subParam
                ? subcategories.find((sub: SubCategory) => sub.slug === subParam)?.id || ""
                : ""
            if (activeSubcat !== activeSubcategory) {
                setActiveSubcategory(activeSubcat)
            }
        }
    }, [searchParams, subcategories])

    const handleSubcategoryChange = (subcategoryId: string) => {
        setActiveSubcategory(subcategoryId)
        const subcategory = subcategories.find((sub) => sub.id === subcategoryId)
        if (subcategory) {
            router.push(`/category/${params.slug}?sub=${subcategory.slug}`)
        } else {
            router.push(`/category/${params.slug}`)
        }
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
      setSelectedPriceRanges([])
      setSelectedBrands([])
    }

    const hasActiveFilters = selectedPriceRanges.length > 0 || selectedBrands.length > 0

    const handleLoadMore = () => {
        if (!loadingMore && hasMore) {
            fetchProducts(true)
        }
    }

    const activeSubcategoryData = subcategories.find((sub) => sub.id === activeSubcategory)

    if (loading && products.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="container py-8">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
                        <div className="flex">
                            <div className="w-64 bg-gray-200 rounded h-96 mr-6"></div>
                            <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-4">
                                {Array.from({ length: 6 }).map((_, index) => (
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
            </div>
        )
    }

    if (!category && !loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="container py-8">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">Category not found</h1>
                        <p className="text-gray-600">The category you're looking for doesn't exist.</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <main className="container py-4">
                {/* Breadcrumb */}
                <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
                    <Link href="/" className="hover:text-green-600">
                        Home
                    </Link>
                    <ChevronRight className="w-4 h-4" />
                    <span className="text-gray-900">{category?.name}</span>
                    {activeSubcategoryData && (
                        <>
                            <ChevronRight className="w-4 h-4" />
                            <span className="text-gray-900">{activeSubcategoryData.name}</span>
                        </>
                    )}
                </nav>

                {/* Mobile Subcategory Tabs */}
                <div className="md:hidden mb-6">
                    <div className="flex overflow-x-auto space-x-2 pb-2">
                        <button
                            onClick={() => handleSubcategoryChange("")}
                            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap flex items-center gap-2 ${!activeSubcategory
                                ? "bg-green-600 text-white"
                                : "bg-white text-gray-700 border border-gray-200"
                                }`}
                        >
                            All
                        </button>
                        {subcategories.map((subcategory) => (
                            <button
                                key={subcategory.id}
                                onClick={() => handleSubcategoryChange(subcategory.id)}
                                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap flex items-center gap-2 ${activeSubcategory === subcategory.id
                                    ? "bg-green-600 text-white"
                                    : "bg-white text-gray-700 border border-gray-200"
                                    }`}
                            >
                                {subcategory.image && (
                                    <div className="w-6 h-6 relative rounded-full overflow-hidden bg-white">
                                        <Image
                                            src={subcategory.image}
                                            alt={subcategory.name}
                                            fill
                                            className="object-cover"
                                            unoptimized
                                        />
                                    </div>
                                )}
                                {subcategory.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex gap-6">
                    {/* Desktop Sidebar */}
                    <div className="hidden md:block w-64 flex-shrink-0">
                        <div className="bg-white rounded-lg border p-4 sticky top-4">
                            <h3 className="font-semibold text-gray-900 mb-4">{category?.name}</h3>
                            <div className="space-y-2">
                                <button
                                    onClick={() => handleSubcategoryChange("")}
                                    className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between group ${!activeSubcategory
                                        ? "bg-green-50 text-green-700 border border-green-200"
                                        : "text-gray-700 hover:bg-gray-50"
                                        }`}
                                >
                                    <span className="font-medium">All Products</span>
                                </button>
                                {subcategories.map((subcategory) => (
                                    <button
                                        key={subcategory.id}
                                        onClick={() => handleSubcategoryChange(subcategory.id)}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between group ${activeSubcategory === subcategory.id
                                            ? "bg-green-50 text-green-700 border border-green-200"
                                            : "text-gray-700 hover:bg-gray-50"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            {subcategory.image && (
                                                <div className={`w-10 h-10 relative rounded-full overflow-hidden border ${activeSubcategory === subcategory.id ? "border-green-200" : "border-gray-100"
                                                    }`}>
                                                    <Image
                                                        src={subcategory.image}
                                                        alt={subcategory.name}
                                                        fill
                                                        className="object-cover"
                                                        unoptimized
                                                    />
                                                </div>
                                            )}
                                            <span className="font-medium">{subcategory.name}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Category Header */}
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                {activeSubcategoryData ? activeSubcategoryData.name : category?.name}
                            </h1>
                            <p className="text-gray-600">
                                {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"} found {products.length > filteredProducts.length && `(${products.length} total)`}
                            </p>
                        </div>

                        {/* Sort and Filter Bar */}
                        <div className="flex items-center justify-between mb-6 bg-white rounded-lg border p-4">
                            <div className="flex items-center space-x-4">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => setShowFilters(!showFilters)}
                                
                                >
                                    <Filter className="w-4 h-4 mr-2" />
                                    Filters
                                </Button>
                            </div>

                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600">Sort by:</span>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                                >
                                    <option value="popularity">Popularity</option>
                                    <option value="price-low">Price: Low to High</option>
                                    <option value="price-high">Price: High to Low</option>
                                    <option value="rating">Customer Rating</option>
                                    <option value="discount">Discount</option>
                                </select>
                            </div>
                        </div>

                        {/* Active Filters Display */}
                        {hasActiveFilters && (
                          <div className="mb-4 flex flex-wrap gap-2">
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

                        {/* Mobile Filters */}
                        {showFilters && (
                            <div className="bg-white rounded-lg border p-4 mb-6">
                                <div className="flex items-center justify-between mb-4">
                                  <h3 className="font-medium">Filters</h3>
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
                                <div className="mb-6 pb-6 border-b">
                                  <h4 className="font-medium text-sm mb-3">Price Range</h4>
                                  <div className="space-y-2">
                                    {[
                                      { id: "under50", label: "Under ₹50" },
                                      { id: "50to100", label: "₹50 - ₹100" },
                                      { id: "above100", label: "Above ₹100" },
                                    ].map(({ id, label }) => (
                                      <label key={id} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded transition">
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
                                  <h4 className="font-medium text-sm mb-3">Brand ({selectedBrands.length})</h4>
                                  <div className="space-y-2 max-h-48 overflow-y-auto">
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
                                        <span className="text-sm text-gray-700 capitalize">{brand}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                            </div>
                        )}

                        {/* Products Grid */}
                        {filteredProducts.length > 0 ? (
                            <div className="space-y-8">
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {filteredProducts.map((product) => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>

                                {/* Load More Button */}
                                {hasMore && (
                                    <div className="flex justify-center pt-4">
                                        <Button
                                            onClick={handleLoadMore}
                                            disabled={loadingMore}
                                            variant="outline"
                                            className="flex items-center space-x-2 min-w-[150px]"
                                        >
                                            {loadingMore ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    <span>Loading...</span>
                                                </>
                                            ) : (
                                                <span>Load More Products</span>
                                            )}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <h3 className="text-xl font-medium text-gray-900 mb-2">No products found</h3>
                                <p className="text-gray-600">
                                  {hasActiveFilters
                                    ? "No products match your selected filters. Try adjusting your criteria."
                                    : "Try selecting a different subcategory or adjusting your filters."}
                                </p>
                                {hasActiveFilters && (
                                  <Button
                                    onClick={clearFilters}
                                    className="mt-4 bg-green-600 hover:bg-green-700"
                                  >
                                    Clear Filters
                                  </Button>
                                )}
                            </div>
                        )}

                        {/* SEO Content Section */}
                        {activeSubcategoryData && (
                            <div className="bg-white rounded-lg border p-6 mt-8">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">About {activeSubcategoryData.name}</h2>
                                <p className="text-gray-600 mb-4">
                                    {activeSubcategoryData.description ||
                                        `Discover our wide range of ${activeSubcategoryData.name.toLowerCase()} products. We offer the best quality items at competitive prices with fast delivery.`}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
