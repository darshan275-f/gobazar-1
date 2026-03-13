"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Package, ShoppingCart, Users, DollarSign, ArrowUpRight, ArrowDownRight, Home } from "lucide-react"
import type { Product } from "@/types"

type DashboardStats = {
  totalRevenue: number
  revenueGrowth: number
  totalOrders: number
  ordersGrowth: number
  totalProducts: number
  productsGrowth: number
  totalUsers: number
  usersGrowth: number
}

type RecentOrderSummary = {
  id: string
  customer: string
  amount: number
  status: string
  createdAt: string
}

const initialStats: DashboardStats = {
  totalRevenue: 0,
  revenueGrowth: 0,
  totalOrders: 0,
  ordersGrowth: 0,
  totalProducts: 0,
  productsGrowth: 0,
  totalUsers: 0,
  usersGrowth: 0,
}

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>(initialStats)
  const [recentOrders, setRecentOrders] = useState<RecentOrderSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [topProducts, setTopProducts] = useState<Product[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null
        const authHeaders: Record<string, string> = {
          "Content-Type": "application/json",
        }
        if (token) {
          authHeaders["Authorization"] = `Bearer ${token}`
        }

        const [statsRes, ordersRes, productsRes, usersRes] = await Promise.all([
          fetch("/api/admin/stats/overview", { headers: authHeaders }),
          fetch("/api/admin/orders", { headers: authHeaders }),
          fetch("/api/products?limit=100&page=1"),
          fetch("/api/admin/users", { headers: authHeaders }),
        ])

        // Orders / revenue stats
        if (statsRes.ok) {
          const statsJson = await statsRes.json()
          const orderStats = statsJson.data || statsJson
          setStats((prev) => ({
            ...prev,
            totalOrders: orderStats.totalOrders || 0,
            totalRevenue: orderStats.totalRevenue || 0,
            // For now, keep growth percentages simple
            revenueGrowth: prev.revenueGrowth || 0,
            ordersGrowth: prev.ordersGrowth || 0,
          }))
        }

        // Recent orders
        if (ordersRes.ok) {
          const ordersJson = await ordersRes.json()
          const ordersData = ordersJson.data || ordersJson
          const list: RecentOrderSummary[] = Array.isArray(ordersData)
            ? ordersData
                .map((o: any) => ({
                  id: o.id,
                  customer: o.user?.name || o.user?.email || "Customer",
                  amount: Number(o.total) || 0,
                  status: o.status || "RECEIVED",
                  createdAt: o.createdAt,
                }))
                .sort(
                  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
                )
                .slice(0, 4)
            : []
          setRecentOrders(list)
        }

        // Products stats
        if (productsRes.ok) {
          const productsJson = await productsRes.json()
          const products: Product[] = productsJson.products || productsJson.data || []
          const total = productsJson.total || products.length || 0
          setStats((prev) => ({
            ...prev,
            totalProducts: total,
            productsGrowth: prev.productsGrowth || 0,
          }))

          const topByStock = [...products]
            .sort((a, b) => (b.stock || 0) - (a.stock || 0))
            .slice(0, 5)
          setTopProducts(topByStock)
        }

        // Users stats
        if (usersRes.ok) {
          const usersJson = await usersRes.json()
          const usersData = usersJson.data || usersJson
          const totalUsers = Array.isArray(usersData) ? usersData.length : 0
          setStats((prev) => ({
            ...prev,
            totalUsers,
            usersGrowth: prev.usersGrowth || 0,
          }))
        }
      } catch (error) {
        console.error("Failed to load admin dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg p-6">
                <div className="bg-gray-200 h-4 rounded mb-4"></div>
                <div className="bg-gray-200 h-8 rounded mb-2"></div>
                <div className="bg-gray-200 h-3 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome back! Here's what's happening with your store.</p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div
              className={`flex items-center space-x-1 text-sm ${
                stats.revenueGrowth > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {stats.revenueGrowth > 0 ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              <span>{Math.abs(stats.revenueGrowth)}%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            ₹{Number(stats.totalRevenue || 0).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Revenue</div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
            <div
              className={`flex items-center space-x-1 text-sm ${
                stats.ordersGrowth > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {stats.ordersGrowth > 0 ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              <span>{Math.abs(stats.ordersGrowth)}%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {Number(stats.totalOrders || 0).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Orders</div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
            <div
              className={`flex items-center space-x-1 text-sm ${
                stats.productsGrowth > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {stats.productsGrowth > 0 ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              <span>{Math.abs(stats.productsGrowth)}%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {Number(stats.totalProducts || 0).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Products</div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            <div
              className={`flex items-center space-x-1 text-sm ${
                stats.usersGrowth > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {stats.usersGrowth > 0 ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              <span>{Math.abs(stats.usersGrowth)}%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {Number(stats.totalUsers || 0).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Users</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Recent Orders</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">#{order.id}</div>
                    <div className="text-sm text-gray-600">{order.customer}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">₹{order.amount.toLocaleString()}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString()}{" "}
                      {new Date(order.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                  <div
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      order.status === "DELIVERED"
                        ? "bg-green-100 text-green-800"
                        : order.status === "ON_THE_WAY"
                        ? "bg-blue-100 text-blue-800"
                        : order.status === "PACKING"
                        ? "bg-yellow-100 text-yellow-800"
                        : order.status === "CANCELED"
                        ? "bg-red-100 text-red-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {order.status.replace(/_/g, " ")}
                  </div>
                </div>
              ))}
              {recentOrders.length === 0 && (
                <div className="text-sm text-gray-500">No recent orders found.</div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Top Products</h2>
            <p className="text-sm text-gray-500">
              Based on current inventory levels. For detailed trends, see Product Analytics.
            </p>
          </div>
          <div className="p-6">
            {topProducts.length === 0 ? (
              <div className="text-sm text-gray-500">No products found.</div>
            ) : (
              <div className="space-y-4">
                {topProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{product.name}</div>
                      <div className="text-xs text-gray-500">
                        {product.categoryId || "Uncategorized"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-gray-900">
                        ₹{Number(product.price || 0).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">{product.stock} in stock</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

