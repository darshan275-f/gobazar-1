"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { User, MapPin, CreditCard, Bell, HelpCircle, LogOut, Edit, Package, ShoppingBag } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"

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

  useEffect(() => {
    if (!user) return

    setEditForm({
      name: user.name || "",
      phone: user.phone || ""
    })

    fetchUserStats()
  }, [user])

  const fetchUserStats = async () => {
    try {

      const [ordersRes, addressesRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/addresses")
      ])

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json()
        const orders = ordersData.data || ordersData

        const totalSpent = orders.reduce(
          (sum: number, order: any) => sum + (order.total || 0),
          0
        )

        setUserStats((prev) => ({
          ...prev,
          totalOrders: orders.length,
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
              <div className="text-center py-8">

                <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />

                <p className="text-gray-600 mb-4">
                  No payment methods saved yet
                </p>

                <Button className="bg-green-600 hover:bg-green-700">
                  Add Payment Method
                </Button>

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