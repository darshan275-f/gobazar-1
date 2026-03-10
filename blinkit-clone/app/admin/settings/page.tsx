"use client"

import { useEffect, useState } from "react"

type StoreSettings = {
  storeName: string
  supportEmail: string
  supportPhone: string
  supportHours: string
}

type DeliverySettings = {
  city: string
  minOrderValue: string
  freeDeliveryThreshold: string
  defaultDeliveryFee: string
}

type NotificationSettings = {
  emailOrderAlerts: boolean
  emailLowStockAlerts: boolean
  emailErrorAlerts: boolean
}

type AdminSettings = {
  store: StoreSettings
  delivery: DeliverySettings
  notifications: NotificationSettings
}

const DEFAULT_SETTINGS: AdminSettings = {
  store: {
    storeName: "Go Bazar",
    supportEmail: "support@gobazar.local",
    supportPhone: "+91 9999999999",
    supportHours: "7 AM – 11 PM, every day",
  },
  delivery: {
    city: "Mumbai",
    minOrderValue: "0",
    freeDeliveryThreshold: "199",
    defaultDeliveryFee: "25",
  },
  notifications: {
    emailOrderAlerts: true,
    emailLowStockAlerts: true,
    emailErrorAlerts: true,
  },
}

const STORAGE_KEY = "admin-settings"

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettings>(DEFAULT_SETTINGS)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      setSettings((prev) => ({
        ...prev,
        ...parsed,
        store: { ...prev.store, ...(parsed.store || {}) },
        delivery: { ...prev.delivery, ...(parsed.delivery || {}) },
        notifications: { ...prev.notifications, ...(parsed.notifications || {}) },
      }))
    } catch (error) {
      console.error("Failed to load admin settings from localStorage:", error)
    }
  }, [])

  const updateStore = (field: keyof StoreSettings, value: string) => {
    setSettings((prev) => ({ ...prev, store: { ...prev.store, [field]: value } }))
  }

  const updateDelivery = (field: keyof DeliverySettings, value: string) => {
    setSettings((prev) => ({ ...prev, delivery: { ...prev.delivery, [field]: value } }))
  }

  const updateNotifications = (field: keyof NotificationSettings, value: boolean) => {
    setSettings((prev) => ({ ...prev, notifications: { ...prev.notifications, [field]: value } }))
  }

  const saveSettings = () => {
    if (typeof window === "undefined") return
    try {
      setSaving(true)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      const timestamp = new Date().toLocaleString()
      setSavedAt(timestamp)
      setTimeout(() => setSaving(false), 400)
    } catch (error) {
      console.error("Failed to save admin settings to localStorage:", error)
      setSaving(false)
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Settings</h1>
          <p className="text-gray-600">
            Configure store details, delivery preferences, and admin notification options.
          </p>
        </div>
        <div className="text-right">
          {savedAt && <p className="text-xs text-gray-500 mb-1">Last saved: {savedAt}</p>}
          <button
            type="button"
            onClick={saveSettings}
            disabled={saving}
            className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Store settings */}
        <section className="bg-white rounded-lg shadow-sm border p-6 space-y-4 xl:col-span-1">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Store information</h2>
            <p className="text-sm text-gray-500">
              These values are shown in emails and support sections of the storefront.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Store name</label>
              <input
                type="text"
                value={settings.store.storeName}
                onChange={(e) => updateStore("storeName", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Support email</label>
              <input
                type="email"
                value={settings.store.supportEmail}
                onChange={(e) => updateStore("supportEmail", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Support phone</label>
              <input
                type="tel"
                value={settings.store.supportPhone}
                onChange={(e) => updateStore("supportPhone", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Support hours</label>
              <input
                type="text"
                value={settings.store.supportHours}
                onChange={(e) => updateStore("supportHours", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </section>

        {/* Delivery settings */}
        <section className="bg-white rounded-lg shadow-sm border p-6 space-y-4 xl:col-span-1">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Delivery preferences</h2>
            <p className="text-sm text-gray-500">
              High‑level delivery rules used across the storefront (for reference).
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Primary city</label>
              <input
                type="text"
                value={settings.delivery.city}
                onChange={(e) => updateDelivery("city", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Minimum order value (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={settings.delivery.minOrderValue}
                  onChange={(e) => updateDelivery("minOrderValue", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Free delivery threshold (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={settings.delivery.freeDeliveryThreshold}
                  onChange={(e) => updateDelivery("freeDeliveryThreshold", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Default delivery fee (₹)</label>
              <input
                type="number"
                min={0}
                value={settings.delivery.defaultDeliveryFee}
                onChange={(e) => updateDelivery("defaultDeliveryFee", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-white rounded-lg shadow-sm border p-6 space-y-4 xl:col-span-1">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Admin notifications</h2>
            <p className="text-sm text-gray-500">
              Choose which email notifications the backend should send to admins.
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.emailOrderAlerts}
                onChange={(e) => updateNotifications("emailOrderAlerts", e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-sm font-medium text-gray-800">Order status alerts</p>
                <p className="text-xs text-gray-500">
                  Send an email to admins when high‑value or failed orders are detected.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.emailLowStockAlerts}
                onChange={(e) => updateNotifications("emailLowStockAlerts", e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-sm font-medium text-gray-800">Low stock alerts</p>
                <p className="text-xs text-gray-500">
                  Get notified when key products fall below the low‑stock threshold.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.emailErrorAlerts}
                onChange={(e) => updateNotifications("emailErrorAlerts", e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-sm font-medium text-gray-800">Error alerts</p>
                <p className="text-xs text-gray-500">
                  Let the backend send summaries for important errors or payment failures.
                </p>
              </div>
            </label>

            <p className="text-xs text-gray-400 pt-1">
              Note: currently these preferences are stored locally in the browser. They can be wired to
              backend configuration in a future step.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

