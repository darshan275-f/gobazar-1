"use client"

export default function AdminSettingsPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
      <p className="text-gray-600 mb-6">
        Global admin settings are not wired up yet. This page is a placeholder for configuring
        things like service areas, notifications, and operational preferences.
      </p>
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <p className="text-sm text-gray-500">
          You can already control many behaviors via environment variables and backend configuration
          files (for example, email settings and admin email in the backend <code>.env</code>).
          When needed, a UI for editing those values safely can be added here.
        </p>
      </div>
    </div>
  )
}

