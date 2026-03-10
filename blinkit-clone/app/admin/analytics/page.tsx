"use client"

import Link from "next/link"

export default function AdminAnalyticsPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics</h1>
      <p className="text-gray-600 mb-6">
        High-level analytics are partially available through the dashboard and product analytics
        pages. This route is a placeholder for a combined analytics view.
      </p>
      <div className="bg-white rounded-lg shadow-sm border p-6 space-y-3">
        <p className="text-sm text-gray-700">
          For now you can:
        </p>
        <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
          <li>
            View order and revenue stats on the <Link href="/admin" className="text-green-700 underline">Admin Dashboard</Link>.
          </li>
          <li>
            See inventory analytics on the{" "}
            <Link href="/admin/products/analytics" className="text-green-700 underline">
              Product Analytics
            </Link>{" "}
            page.
          </li>
        </ul>
      </div>
    </div>
  )
}

