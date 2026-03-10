"use client"

export default function AdminCouponsPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Coupons</h1>
      <p className="text-gray-600 mb-6">
        Coupon management UI is not implemented yet. The backend already has coupon support for
        orders; this page is reserved for creating and managing promo codes.
      </p>
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <p className="text-sm text-gray-500">
          In the current setup, sample coupons like <code>WELCOME10</code> and <code>SAVE50</code>{' '}
          are seeded in the database. A full CRUD interface for coupons can be added here later.
        </p>
      </div>
    </div>
  )
}

