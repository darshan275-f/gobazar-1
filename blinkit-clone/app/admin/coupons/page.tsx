"use client"

import { useEffect, useMemo, useState } from "react"
import { Plus, Edit, Trash2, Percent, ToggleLeft, ToggleRight } from "lucide-react"
import type { Coupon } from "@/types"
import { formatPrice } from "@/lib/utils"

type CouponFormState = {
  id?: string
  code: string
  description: string
  discountType: "percentage" | "fixed"
  discountValue: string
  minOrderValue: string
  maxDiscount: string
  validFrom: string
  validTo: string
  isActive: boolean
  usageLimit: string
}

const emptyForm: CouponFormState = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minOrderValue: "",
  maxDiscount: "",
  validFrom: "",
  validTo: "",
  isActive: true,
  usageLimit: "",
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<CouponFormState>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        setError(null)
        const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null

        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        }
        if (token) {
          headers["Authorization"] = `Bearer ${token}`
        }

        const response = await fetch("/api/admin/coupons", { headers })
        const data = await response.json()

        if (!response.ok || data.success === false) {
          console.error("❌ [Admin Coupons] Failed to fetch coupons:", data)
          setError("Failed to load coupons.")
          return
        }

        const couponsData = data.data || data
        setCoupons(Array.isArray(couponsData) ? couponsData : [])
      } catch (err) {
        console.error("💥 [Admin Coupons] Exception fetching coupons:", err)
        setError("Failed to load coupons.")
      } finally {
        setLoading(false)
      }
    }

    fetchCoupons()
  }, [])

  const handleChange = (field: keyof CouponFormState, value: string | boolean) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const startEdit = (coupon: Coupon) => {
    setEditingId(coupon.id)
    setForm({
      id: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minOrderValue: String(coupon.minOrderValue),
      maxDiscount: coupon.maxDiscount != null ? String(coupon.maxDiscount) : "",
      validFrom: coupon.validFrom.slice(0, 16),
      validTo: coupon.validTo.slice(0, 16),
      isActive: coupon.isActive,
      usageLimit: "",
    })
  }

  const saveCoupon = async () => {
    if (!form.code || !form.description || !form.discountValue || !form.minOrderValue || !form.validFrom || !form.validTo) {
      alert("Please fill in all required fields.")
      return
    }

    try {
      setSaving(true)
      setError(null)

      const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      }
      if (token) {
        headers["Authorization"] = `Bearer ${token}`
      }

      const payload = {
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        discountType: form.discountType === "percentage" ? "PERCENTAGE" : "FIXED",
        discountValue: Number(form.discountValue),
        minOrderValue: Number(form.minOrderValue),
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
        validFrom: new Date(form.validFrom).toISOString(),
        validTo: new Date(form.validTo).toISOString(),
        isActive: form.isActive,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
      }

      const method = editingId ? "PUT" : "POST"
      const url = editingId ? `/api/admin/coupons?id=${editingId}` : "/api/admin/coupons"

      const response = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok || data.success === false) {
        console.error("❌ [Admin Coupons] Failed to save coupon:", data)
        alert(data.error || data.message || "Failed to save coupon")
        return
      }

      const saved: Coupon = data.data || data

      setCoupons((prev) => {
        if (editingId) {
          return prev.map((c) => (c.id === editingId ? saved : c))
        }
        return [saved, ...prev]
      })

      resetForm()
    } catch (err) {
      console.error("💥 [Admin Coupons] Exception saving coupon:", err)
      alert("Failed to save coupon")
    } finally {
      setSaving(false)
    }
  }

  const deleteCoupon = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      }
      if (token) {
        headers["Authorization"] = `Bearer ${token}`
      }

      const response = await fetch(`/api/admin/coupons?id=${id}`, {
        method: "DELETE",
        headers,
      })
      const data = await response.json()

      if (!response.ok || data.success === false) {
        console.error("❌ [Admin Coupons] Failed to delete coupon:", data)
        alert(data.error || data.message || "Failed to delete coupon")
        return
      }

      setCoupons((prev) => prev.filter((c) => c.id !== id))
      if (editingId === id) {
        resetForm()
      }
    } catch (err) {
      console.error("💥 [Admin Coupons] Exception deleting coupon:", err)
      alert("Failed to delete coupon")
    }
  }

  const toggleActive = async (coupon: Coupon) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      }
      if (token) {
        headers["Authorization"] = `Bearer ${token}`
      }

      const response = await fetch(`/api/admin/coupons?id=${coupon.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ isActive: !coupon.isActive }),
      })
      const data = await response.json()

      if (!response.ok || data.success === false) {
        console.error("❌ [Admin Coupons] Failed to toggle coupon:", data)
        alert(data.error || data.message || "Failed to update coupon")
        return
      }

      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? { ...c, isActive: !c.isActive } : c)))
    } catch (err) {
      console.error("💥 [Admin Coupons] Exception toggling coupon:", err)
      alert("Failed to update coupon")
    }
  }

  const activeCount = useMemo(() => coupons.filter((c) => c.isActive).length, [coupons])

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="bg-white rounded-lg p-6">
            <div className="h-10 bg-gray-200 rounded mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 bg-gray-100 rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Coupons</h1>
          <p className="text-gray-600">
            Create and manage promo codes that customers can apply at checkout.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg border shadow-sm p-4">
          <p className="text-xs uppercase text-gray-500 mb-1">Total Coupons</p>
          <p className="text-2xl font-semibold text-gray-900">{coupons.length}</p>
        </div>
        <div className="bg-white rounded-lg border shadow-sm p-4">
          <p className="text-xs uppercase text-gray-500 mb-1">Active</p>
          <p className="text-2xl font-semibold text-green-700">{activeCount}</p>
        </div>
        <div className="bg-white rounded-lg border shadow-sm p-4">
          <p className="text-xs uppercase text-gray-500 mb-1">Inactive / Expired</p>
          <p className="text-2xl font-semibold text-gray-800">{coupons.length - activeCount}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="bg-white rounded-lg shadow-sm border p-6 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {editingId ? "Edit Coupon" : "Create Coupon"}
            </h2>
            <button
              className="flex items-center gap-1 text-sm text-green-700 hover:text-green-800"
              onClick={resetForm}
              type="button"
            >
              <Plus className="w-4 h-4" />
              New
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Code<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => handleChange("code", e.target.value.toUpperCase())}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="WELCOME10"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Description<span className="text-red-500">*</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                rows={2}
                placeholder="10% off on first order"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Discount Type
                </label>
                <select
                  value={form.discountType}
                  onChange={(e) => handleChange("discountType", e.target.value as CouponFormState["discountType"])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (₹)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Discount Value<span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    value={form.discountValue}
                    onChange={(e) => handleChange("discountValue", e.target.value)}
                    className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <Percent className="w-3 h-3 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Min Order Value (₹)<span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.minOrderValue}
                  onChange={(e) => handleChange("minOrderValue", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Max Discount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.maxDiscount}
                  onChange={(e) => handleChange("maxDiscount", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Valid From<span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={form.validFrom}
                  onChange={(e) => handleChange("validFrom", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Valid To<span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={form.validTo}
                  onChange={(e) => handleChange("validTo", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-[auto,1fr] items-center gap-2">
              <button
                type="button"
                onClick={() => handleChange("isActive", !form.isActive)}
                className="inline-flex items-center justify-center"
              >
                {form.isActive ? (
                  <ToggleRight className="w-6 h-6 text-green-600" />
                ) : (
                  <ToggleLeft className="w-6 h-6 text-gray-400" />
                )}
              </button>
              <div>
                <p className="text-sm font-medium text-gray-800">
                  {form.isActive ? "Coupon is active" : "Coupon is inactive"}
                </p>
                <p className="text-xs text-gray-500">Inactive coupons cannot be applied at checkout.</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Usage Limit (per code)</label>
              <input
                type="number"
                min={0}
                value={form.usageLimit}
                onChange={(e) => handleChange("usageLimit", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Leave empty for unlimited"
              />
            </div>

            <button
              type="button"
              onClick={saveCoupon}
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : editingId ? "Update Coupon" : "Create Coupon"}
            </button>
          </div>
        </div>

        {/* List */}
        <div className="bg-white rounded-lg shadow-sm border p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">All Coupons</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-gray-500">Code</th>
                  <th className="px-4 py-2 text-left font-medium text-gray-500">Details</th>
                  <th className="px-4 py-2 text-left font-medium text-gray-500">Validity</th>
                  <th className="px-4 py-2 text-left font-medium text-gray-500">Status</th>
                  <th className="px-4 py-2 text-right font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-gray-900">{coupon.code}</div>
                      <div className="text-xs text-gray-500 max-w-xs truncate">{coupon.description}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-gray-700">
                        {String(coupon.discountType).toUpperCase() === "PERCENTAGE" ? (
                          <>
                            {coupon.discountValue}% off{coupon.maxDiscount && (
                              <> (up to {formatPrice(coupon.maxDiscount)})</>
                            )}
                          </>
                        ) : (
                          <>{formatPrice(coupon.discountValue)} off</>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        Min order {formatPrice(coupon.minOrderValue)}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-600">
                      <div>{new Date(coupon.validFrom).toLocaleDateString()}</div>
                      <div className="text-gray-500">
                        to {new Date(coupon.validTo).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleActive(coupon)}
                        className="inline-flex items-center gap-1 text-xs"
                      >
                        {coupon.isActive ? (
                          <>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                              Active
                            </span>
                          </>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                            Inactive
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(coupon)}
                          className="p-1 rounded hover:bg-gray-100 text-gray-600"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCoupon(coupon.id)}
                          className="p-1 rounded hover:bg-red-50 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-500">
                      No coupons found. Create your first coupon using the form on the left.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

