"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import {
  User,
  MapPin,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  Edit,
  Package,
  ShoppingBag,
  Smartphone,
  Wallet,
  Building2,
  Star,
  Trash2
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"

type SavedPaymentMethodType = "RAZORPAY" | "UPI" | "CARD" | "NETBANKING" | "WALLET" | "COD"

interface SavedPaymentMethod {
  id: string
  type: SavedPaymentMethodType
  label: string
  details: string
  isDefault?: boolean
  createdAt: string
}

export default function ProfilePage() {

  const { user, logout, setUser } = useAuth()

  const [activeTab, setActiveTab] = useState("profile")
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})

  const [userStats, setUserStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    savedAddresses: 0
  })

  const [editForm, setEditForm] = useState({
    name: "",
    phone: ""
  })

  const [paymentMethods, setPaymentMethods] = useState<SavedPaymentMethod[]>([])
  const [isEditingPayment, setIsEditingPayment] = useState(false)
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null)
  const [paymentForm, setPaymentForm] = useState<{
    type: SavedPaymentMethodType
    label: string
    details: string
    isDefault: boolean
  }>({
    type: "RAZORPAY",
    label: "",
    details: "",
    isDefault: false
  })
  const [paymentFormError, setPaymentFormError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return

    setEditForm({
      name: user.name || "",
      phone: user.phone || ""
    })

    fetchUserStats()
    loadPaymentMethods()
  }, [user])

  const loadPaymentMethods = () => {
    if (!user) return
    try {
      const storageKey = `paymentMethods_${user.id}`
      const stored = typeof window !== "undefined" ? localStorage.getItem(storageKey) : null
      if (!stored) return

      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed)) {
        setPaymentMethods(parsed)
      }
    } catch (error) {
      console.error("Error loading payment methods:", error)
    }
  }

  const persistPaymentMethods = (methods: SavedPaymentMethod[]) => {
    if (!user) return
    try {
      const storageKey = `paymentMethods_${user.id}`
      setPaymentMethods(methods)
      if (typeof window !== "undefined") {
        localStorage.setItem(storageKey, JSON.stringify(methods))
      }
    } catch (error) {
      console.error("Error saving payment methods:", error)
    }
  }

  const fetchUserStats = async () => {
    try {

      const [ordersRes, addressesRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/addresses")
      ])

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json()
        const rawOrders = ordersData.data || ordersData

        // Only count orders that have confirmed payment
        const confirmedOrders = (rawOrders as any[]).filter(
          (order) =>
            !order.paymentStatus || order.paymentStatus === "PAID"
        )

        const totalSpent = confirmedOrders.reduce(
          (sum: number, order: any) => sum + (order.total || 0),
          0
        )

        setUserStats((prev) => ({
          ...prev,
          totalOrders: confirmedOrders.length,
          totalSpent
        }))
      }

      if (addressesRes.ok) {
        const addressesData = await addressesRes.json()
        const addresses = addressesData.data || addressesData

        setUserStats((prev) => ({
          ...prev,
          savedAddresses: addresses.length
        }))
      }

    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  const validateForm = () => {

    const newErrors: { name?: string; phone?: string } = {}

    if (!editForm.name.trim()) {
      newErrors.name = "Full name is required"
    }

    if (!editForm.phone.trim()) {
      newErrors.phone = "Phone number required"
    } else if (!/^\d{10}$/.test(editForm.phone)) {
      newErrors.phone = "Phone must be 10 digits"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleUpdateProfile = async () => {

    if (!validateForm()) return

    setIsLoading(true)

    try {

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm)
      })

      const data = await res.json()

      if (res.ok) {

        const updatedUser = {
          ...(user as any),
          name: editForm.name,
          phone: editForm.phone
        }

        setUser(updatedUser)
        localStorage.setItem("user", JSON.stringify(updatedUser))

        setIsEditing(false)
        setErrors({})

        alert("Profile updated successfully")

      } else {
        alert(data.message || "Update failed")
      }

    } catch (error) {
      console.error(error)
      alert("Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  const validatePaymentForm = () => {
    if (!paymentForm.label.trim()) {
      setPaymentFormError("Please give this payment method a name")
      return false
    }
    if (paymentForm.type !== "COD" && !paymentForm.details.trim()) {
      setPaymentFormError("Please enter payment details (e.g. UPI ID or card nickname)")
      return false
    }
    setPaymentFormError(null)
    return true
  }

  const resetPaymentForm = () => {
    setPaymentForm({
      type: "RAZORPAY",
      label: "",
      details: "",
      isDefault: false
    })
    setEditingPaymentId(null)
    setIsEditingPayment(false)
    setPaymentFormError(null)
  }

  const handleSavePaymentMethod = () => {
    if (!user) return
    if (!validatePaymentForm()) return

    const id = editingPaymentId || (typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `pm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`)

    let updatedMethods: SavedPaymentMethod[]

    if (editingPaymentId) {
      updatedMethods = paymentMethods.map((method) =>
        method.id === editingPaymentId
          ? {
            ...method,
            type: paymentForm.type,
            label: paymentForm.label.trim(),
            details: paymentForm.type === "COD" ? "" : paymentForm.details.trim(),
            isDefault: paymentForm.isDefault
          }
          : {
            ...method,
            isDefault: paymentForm.isDefault && method.id !== editingPaymentId ? false : method.isDefault
          }
      )
    } else {
      const newMethod: SavedPaymentMethod = {
        id,
        type: paymentForm.type,
        label: paymentForm.label.trim(),
        details: paymentForm.type === "COD" ? "" : paymentForm.details.trim(),
        isDefault: paymentForm.isDefault || paymentMethods.length === 0,
        createdAt: new Date().toISOString()
      }

      updatedMethods = paymentMethods.map((method) =>
        paymentForm.isDefault ? { ...method, isDefault: false } : method
      )
      updatedMethods = [...updatedMethods, newMethod]
    }

    persistPaymentMethods(updatedMethods)
    resetPaymentForm()
  }

  const handleEditPaymentMethod = (method: SavedPaymentMethod) => {
    setEditingPaymentId(method.id)
    setIsEditingPayment(true)
    setPaymentForm({
      type: method.type,
      label: method.label,
      details: method.details,
      isDefault: !!method.isDefault
    })
    setPaymentFormError(null)
  }

  const handleRemovePaymentMethod = (id: string) => {
    if (!confirm("Remove this payment method?")) return
    const remaining = paymentMethods.filter((method) => method.id !== id)

    if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true }
    }

    persistPaymentMethods(remaining)
  }

  const handleSetDefaultPaymentMethod = (id: string) => {
    const updated = paymentMethods.map((method) => ({
      ...method,
      isDefault: method.id === id
    }))
    persistPaymentMethods(updated)
  }

  const renderPaymentMethodIcon = (type: SavedPaymentMethodType) => {
    if (type === "UPI") return <Smartphone className="w-4 h-4 text-green-600" />
    if (type === "CARD") return <CreditCard className="w-4 h-4 text-indigo-600" />
    if (type === "NETBANKING") return <Building2 className="w-4 h-4 text-blue-600" />
    if (type === "WALLET") return <Wallet className="w-4 h-4 text-purple-600" />
    if (type === "COD") return <Package className="w-4 h-4 text-gray-700" />
    return <CreditCard className="w-4 h-4 text-green-600" />
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Please Sign In</h1>
          <Link href="/auth/login?redirect=/profile">
            <Button>Sign In</Button>
          </Link>
        </div>
      </div>
    )
  }

  const menuItems = [
    { id: "profile", label: "Profile Information", icon: User },
    { id: "addresses", label: "Saved Addresses", icon: MapPin },
    { id: "orders", label: "My Orders", icon: Package },
    { id: "payments", label: "Payment Methods", icon: CreditCard },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "help", label: "Help & Support", icon: HelpCircle }
  ]

  return (
    <div className="min-h-screen bg-gray-50">

      <Header />

      <main className="container py-8">

        <h1 className="text-3xl font-bold mb-8">My Account</h1>

        <div className="grid lg:grid-cols-4 gap-8">

          {/* Sidebar */}

          <div className="bg-white rounded-lg shadow-sm p-6">

            <div className="flex items-center space-x-3 mb-6">
              <User className="w-8 h-8 text-green-600" />
              <div>
                <h3 className="font-semibold">{user.name}</h3>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>
            </div>

            <nav className="space-y-2">

              {menuItems.map((item) => {

                const Icon = item.icon

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-50 rounded w-full"
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                )
              })}

              <button
                onClick={logout}
                className="flex items-center space-x-3 text-red-600 px-3 py-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>

            </nav>
          </div>

          {/* Content */}

          <div className="lg:col-span-3 bg-white rounded-lg shadow-sm p-6">

            {/* PROFILE */}

            {activeTab === "profile" && (
              <div>

                <div className="flex justify-between mb-6">

                  <h2 className="text-xl font-semibold">Profile Information</h2>

                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    {isEditing ? "Cancel" : "Edit"}
                  </Button>

                </div>

                <div className="grid md:grid-cols-2 gap-6">

                  {/* NAME */}

                  <div>
                    <label className="text-sm font-medium">Full Name</label>

                    {isEditing ? (
                      <>
                        <input
                          className="border p-3 rounded w-full"
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm({ ...editForm, name: e.target.value })
                          }
                        />

                        {errors.name && (
                          <p className="text-red-500 text-sm">{errors.name}</p>
                        )}
                      </>
                    ) : (
                      <div className="p-3 bg-gray-50 rounded">{user.name}</div>
                    )}
                  </div>

                  {/* EMAIL */}

                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <div className="p-3 bg-gray-50 rounded">{user.email}</div>
                  </div>

                  {/* PHONE */}

                  <div>
                    <label className="text-sm font-medium">Phone</label>

                    {isEditing ? (
                      <>
                        <input
                          className="border p-3 rounded w-full"
                          value={editForm.phone}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              phone: e.target.value.replace(/\D/g, "")
                            })
                          }
                        />

                        {errors.phone && (
                          <p className="text-red-500 text-sm">{errors.phone}</p>
                        )}
                      </>
                    ) : (
                      <div className="p-3 bg-gray-50 rounded">
                        {user.phone || "Not provided"}
                      </div>
                    )}
                  </div>

                  {/* MEMBER SINCE */}

                  <div>
                    <label className="text-sm font-medium">Member Since</label>
                    <div className="p-3 bg-gray-50 rounded">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </div>

                </div>

                {isEditing && (
                  <div className="mt-6 flex gap-3">
                    <Button
                      onClick={handleUpdateProfile}
                      disabled={isLoading}
                    >
                      {isLoading ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                )}

              </div>
            )}

            {/* ADDRESSES */}

            {activeTab === "addresses" && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Saved Addresses</h2>

                <div className="text-center py-8">

                  <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />

                  <p className="text-gray-600 mb-4">
                    Manage your delivery addresses
                  </p>

                  <Link href="/profile/addresses">
                    <Button className="bg-green-600 hover:bg-green-700">
                      View All Addresses
                    </Button>
                  </Link>

                </div>
              </div>
            )}

            {/* ORDERS */}

            {activeTab === "orders" && (
              <div>

                <h2 className="text-xl font-semibold mb-6">My Orders</h2>

                <div className="grid md:grid-cols-3 gap-6 mb-6">

                  <div className="bg-blue-50 border rounded-lg p-4 text-center">
                    <Package className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">
                      {userStats.totalOrders}
                    </div>
                    <div className="text-sm text-blue-600">Total Orders</div>
                  </div>

                  <div className="bg-green-50 border rounded-lg p-4 text-center">
                    <ShoppingBag className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">
                      ₹{userStats.totalSpent}
                    </div>
                    <div className="text-sm text-green-600">Total Spent</div>
                  </div>

                  <div className="bg-purple-50 border rounded-lg p-4 text-center">
                    <MapPin className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-600">
                      {userStats.savedAddresses}
                    </div>
                    <div className="text-sm text-purple-600">Saved Addresses</div>
                  </div>

                </div>

              </div>
            )}

            {/* PAYMENTS */}

            {activeTab === "payments" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-green-600" />
                      Payment Methods
                    </h2>
                    <p className="text-sm text-gray-600">
                      Save your preferred payment methods for faster checkout. We never store your card details on our servers.
                    </p>
                  </div>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      resetPaymentForm()
                      setIsEditingPayment(true)
                    }}
                  >
                    Add Payment Method
                  </Button>
                </div>

                {paymentMethods.length === 0 && !isEditingPayment && (
                  <div className="text-center py-12 border rounded-lg bg-gray-50">
                    <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No payment methods saved</h3>
                    <p className="text-gray-600 mb-4">
                      Add a payment method to quickly complete your future orders.
                    </p>
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => {
                        resetPaymentForm()
                        setIsEditingPayment(true)
                      }}
                    >
                      Add Payment Method
                    </Button>
                  </div>
                )}

                {paymentMethods.length > 0 && (
                  <div className="space-y-4 mb-8">
                    {paymentMethods.map((method) => (
                      <div
                        key={method.id}
                        className="flex items-center justify-between border rounded-lg p-4 bg-gray-50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white border">
                            {renderPaymentMethodIcon(method.type)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">
                                {method.label}
                              </h3>
                              {method.isDefault && (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                  <Star className="w-3 h-3" />
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              {method.type === "UPI" && "UPI ID: "}
                              {method.type === "CARD" && "Card: "}
                              {method.type === "NETBANKING" && "Netbanking: "}
                              {method.type === "WALLET" && "Wallet: "}
                              {method.type === "COD" && "Cash on Delivery"}
                              {method.type !== "COD" && method.details ? method.details : ""}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              Added on {new Date(method.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {!method.isDefault && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSetDefaultPaymentMethod(method.id)}
                            >
                              Set as Default
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditPaymentMethod(method)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => handleRemovePaymentMethod(method.id)}
                            aria-label="Remove payment method"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {isEditingPayment && (
                  <div className="border rounded-lg p-4 bg-white">
                    <h3 className="text-lg font-semibold mb-4">
                      {editingPaymentId ? "Edit Payment Method" : "Add Payment Method"}
                    </h3>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-sm font-medium block mb-1">
                          Payment Type
                        </label>
                        <select
                          className="border p-2 rounded w-full bg-white"
                          value={paymentForm.type}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({
                              ...prev,
                              type: e.target.value as SavedPaymentMethodType
                            }))
                          }
                        >
                          <option value="RAZORPAY">Razorpay Online (Recommended)</option>
                          <option value="UPI">UPI ID</option>
                          <option value="CARD">Card (Saved Nickname)</option>
                          <option value="NETBANKING">Netbanking</option>
                          <option value="WALLET">Wallet</option>
                          <option value="COD">Cash on Delivery</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-sm font-medium block mb-1">
                          Name this method
                        </label>
                        <input
                          className="border p-2 rounded w-full"
                          placeholder="e.g. Personal UPI, Work Card"
                          value={paymentForm.label}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({
                              ...prev,
                              label: e.target.value
                            }))
                          }
                        />
                      </div>
                    </div>

                    {paymentForm.type !== "COD" && (
                      <div className="mb-4">
                        <label className="text-sm font-medium block mb-1">
                          Payment details
                        </label>
                        <input
                          className="border p-2 rounded w-full"
                          placeholder={
                            paymentForm.type === "UPI"
                              ? "yourname@upi"
                              : paymentForm.type === "CARD"
                                ? "Card nickname or last 4 digits"
                                : "Short description"
                          }
                          value={paymentForm.details}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({
                              ...prev,
                              details: e.target.value
                            }))
                          }
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          These details are stored only in your browser as preferences. Actual card/UPI processing happens securely via Razorpay.
                        </p>
                      </div>
                    )}

                    <div className="flex items-center mb-4">
                      <input
                        id="default-payment-method"
                        type="checkbox"
                        className="mr-2"
                        checked={paymentForm.isDefault}
                        onChange={(e) =>
                          setPaymentForm((prev) => ({
                            ...prev,
                            isDefault: e.target.checked
                          }))
                        }
                      />
                      <label htmlFor="default-payment-method" className="text-sm text-gray-700">
                        Set as default payment method for future orders
                      </label>
                    </div>

                    {paymentFormError && (
                      <p className="text-sm text-red-600 mb-3">
                        {paymentFormError}
                      </p>
                    )}

                    <div className="flex gap-3">
                      <Button onClick={handleSavePaymentMethod}>
                        {editingPaymentId ? "Save Changes" : "Save Payment Method"}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={resetPaymentForm}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* NOTIFICATIONS */}

            {activeTab === "notifications" && (
              <div className="space-y-4">

                <h2 className="text-xl font-semibold mb-6">
                  Notification Settings
                </h2>

                <div className="flex justify-between border p-4 rounded-lg">
                  <div>
                    <h3 className="font-medium">Order Updates</h3>
                    <p className="text-sm text-gray-600">
                      Get notified about order status
                    </p>
                  </div>
                  <input type="checkbox" defaultChecked />
                </div>

                <div className="flex justify-between border p-4 rounded-lg">
                  <div>
                    <h3 className="font-medium">Promotional Offers</h3>
                    <p className="text-sm text-gray-600">
                      Receive deals and offers
                    </p>
                  </div>
                  <input type="checkbox" defaultChecked />
                </div>

              </div>
            )}

            {/* HELP */}

            {activeTab === "help" && (
              <div className="space-y-4">

                <h2 className="text-xl font-semibold mb-6">
                  Help & Support
                </h2>

                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Contact Support</h3>
                  <Button variant="outline">Contact Us</Button>
                </div>

                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">FAQ</h3>
                  <Button variant="outline">View FAQ</Button>
                </div>

              </div>
            )}

          </div>
        </div>

      </main>
    </div>
  )
}