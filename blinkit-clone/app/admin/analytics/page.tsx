"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { DollarSign, ShoppingCart, BarChart3, PieChart, ArrowUpRight, ArrowDownRight, Package } from "lucide-react"
import { formatPrice } from "@/lib/utils"

type OrdersByStatus = Record<string, number>

type OrderStats = {
  totalOrders: number
  totalRevenue: number
  averageOrderValue: number
  ordersByStatus: OrdersByStatus
}

type BackendStatsResponse = {
  success?: boolean
  data?: OrderStats
  totalOrders?: number
  totalRevenue?: number
  averageOrderValue?: number
  ordersByStatus?: OrdersByStatus
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<OrderStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setError(null)

        const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null

        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        }

        if (token) {
          headers["Authorization"] = `Bearer ${token}`
        }

        const response = await fetch("/api/admin/stats/overview", { headers })
        const data: BackendStatsResponse = await response.json()

        if (!response.ok || data.success === false) {
          console.error("❌ [Admin Analytics] Failed to fetch stats:", data)
          setError("Failed to load analytics data.")
          return
        }

        const payload = data.data || (data as OrderStats)

        setStats({
          totalOrders: payload.totalOrders ?? 0,
          totalRevenue: payload.totalRevenue ?? 0,
          averageOrderValue: payload.averageOrderValue ?? 0,
          ordersByStatus: payload.ordersByStatus ?? {},
        })
      } catch (err) {
        console.error("💥 [Admin Analytics] Exception fetching stats:", err)
        setError("Failed to load analytics data.")
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const statusBreakdown = useMemo(() => {
    if (!stats) return []
    const entries = Object.entries(stats.ordersByStatus || {})
    const total = entries.reduce((sum, [, count]) => sum + count, 0) || 1

    return entries
      .map(([status, count]) => ({
        status,
        count,
        percentage: (count / total) * 100,
      }))
      .sort((a, b) => b.count - a.count)
  }, [stats])

  const deliveredRate = useMemo(() => {
    if (!stats) return 0
    const delivered = stats.ordersByStatus?.DELIVERED || 0
    const total = stats.totalOrders || 0
    if (!total) return 0
    return (delivered / total) * 100
  }, [stats])

  const canceledRate = useMemo(() => {
    if (!stats) return 0
    const canceled = stats.ordersByStatus?.CANCELED || 0
    const total = stats.totalOrders || 0
    if (!total) return 0
    return (canceled / total) * 100
  }, [stats])

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-gray-200 rounded" />
            <div className="h-64 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics</h1>
          <p className="text-gray-600">
            Combined view of revenue, orders, and fulfillment performance across your store.
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link href="/admin" className="text-green-700 hover:underline">
            View Dashboard
          </Link>
          <span className="text-gray-300">|</span>
          <Link href="/admin/products/analytics" className="text-green-700 hover:underline">
            Product Analytics
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Key KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg border shadow-sm p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Revenue</p>
            <p className="text-2xl font-semibold text-gray-900">
              {formatPrice(stats?.totalRevenue || 0)}
            </p>
            <p className="text-xs text-gray-500 mt-1">All-time, across all orders</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border shadow-sm p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Orders</p>
            <p className="text-2xl font-semibold text-gray-900">
              {stats?.totalOrders.toLocaleString() || 0}
            </p>
            <p className="text-xs text-gray-500 mt-1">Completed and in-progress</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border shadow-sm p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Average Order Value</p>
            <p className="text-2xl font-semibold text-gray-900">
              {formatPrice(stats?.averageOrderValue || 0)}
            </p>
            <p className="text-xs text-gray-500 mt-1">Revenue per order</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-purple-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border shadow-sm p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Delivery Success Rate</p>
            <p className="text-2xl font-semibold text-gray-900">
              {deliveredRate.toFixed(1)}%
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {deliveredRate >= 90 ? "Great fulfillment performance" : "Room to improve delivery rate"}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
            {deliveredRate >= 50 ? (
              <ArrowUpRight className="w-5 h-5 text-emerald-600" />
            ) : (
              <ArrowDownRight className="w-5 h-5 text-amber-600" />
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Orders by status */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Orders by Status</h2>
              <p className="text-sm text-gray-500">
                Breakdown of all orders by their current status.
              </p>
            </div>
            <PieChart className="w-5 h-5 text-blue-600" />
          </div>

          <div className="space-y-3">
            {statusBreakdown.map(({ status, count, percentage }) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-2 w-2 rounded-full ${
                      status === "DELIVERED"
                        ? "bg-green-500"
                        : status === "CANCELED"
                        ? "bg-red-500"
                        : status === "ON_THE_WAY"
                        ? "bg-blue-500"
                        : status === "PACKING"
                        ? "bg-amber-500"
                        : "bg-gray-400"
                    }`}
                  />
                  <span className="text-sm font-medium text-gray-800">
                    {status.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full bg-green-500"
                      style={{ width: `${percentage.toFixed(1)}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600">
                    {count} ({percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            ))}

            {statusBreakdown.length === 0 && (
              <p className="text-sm text-gray-500">No orders yet to analyze.</p>
            )}
          </div>
        </div>

        {/* Cancellation insights */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Cancellation Overview</h2>
              <p className="text-sm text-gray-500">
                How many orders are being canceled compared to total volume.
              </p>
            </div>
            <Package className="w-5 h-5 text-red-500" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Cancellation Rate</span>
              <span className="text-base font-semibold text-gray-900">
                {canceledRate.toFixed(1)}%
              </span>
            </div>

            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
              <div
                className="h-3 rounded-full bg-red-500"
                style={{ width: `${Math.min(canceledRate, 100).toFixed(1)}%` }}
              />
            </div>

            <p className="text-xs text-gray-500">
              Lower cancellation rates generally indicate good stock accuracy, pricing, and delivery
              slot reliability.
            </p>
          </div>
        </div>
      </div>

      {/* Helper section linking to other tools */}
      <div className="bg-white rounded-lg shadow-sm border p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-2">Next steps</h2>
        <p className="text-sm text-gray-600 mb-3">
          Use the other admin tools to act on what you see here:
        </p>
        <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
          <li>
            Reduce cancellations by updating stock and prices in{" "}
            <Link href="/admin/products" className="text-green-700 underline">
              Products
            </Link>
            .
          </li>
          <li>
            Monitor per-product performance in{" "}
            <Link href="/admin/products/analytics" className="text-green-700 underline">
              Product Analytics
            </Link>
            .
          </li>
          <li>
            Track individual orders and resolve issues faster in{" "}
            <Link href="/admin/orders" className="text-green-700 underline">
              Orders
            </Link>
            .
          </li>
        </ul>
      </div>
    </div>
  )
}

