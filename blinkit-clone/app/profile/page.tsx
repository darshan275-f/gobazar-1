"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { User, MapPin, CreditCard, Bell, HelpCircle, LogOut, Edit, Package, ShoppingBag } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function ProfilePage() {
  const { user, logout, setUser  } = useAuth()
  const router = useRouter()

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
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(editForm)
      })

      const data = await res.json()

    if (res.ok) {

 const updatedUser = {
  ...(user as any),
  name: editForm.name,
  phone: editForm.phone
}

  setUser(updatedUser)  // ⭐ update AuthContext
  localStorage.setItem("user", JSON.stringify(updatedUser)) // keep localStorage updated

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
    { id: "addresses", label: "Saved Addresses", icon: MapPin, link: "/profile/addresses" },
    { id: "orders", label: "My Orders", icon: Package, link: "/orders" },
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

                if (item.link) {
                  return (
                    <Link key={item.id} href={item.link}>
                      <div className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-50 rounded">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                    </Link>
                  )
                }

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

                  {/* Name */}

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

                  {/* Email */}

                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <div className="p-3 bg-gray-50 rounded">{user.email}</div>
                  </div>

                  {/* Phone */}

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

                  {/* Member since */}

                  <div>
                    <label className="text-sm font-medium">Member Since</label>
                    <div className="p-3 bg-gray-50 rounded">
                   {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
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

          </div>
        </div>
      </main>
    </div>
  )
}