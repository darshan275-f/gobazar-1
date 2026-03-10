"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, UserCheck, UserX } from "lucide-react"
import type { User } from "@/types"

type UserWithMeta = User & {
  orderCount?: number
  lastOrderAt?: string
}

type RoleFilter = "all" | "user" | "admin"

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserWithMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        console.log("📊 [Admin Users] Fetching users...")

        const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null

        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        }

        if (token) {
          headers["Authorization"] = `Bearer ${token}`
        }

        const response = await fetch("/api/admin/users", { headers })
        const data = await response.json()

        console.log("📊 [Admin Users] Response:", data)

        if (response.ok && data.success !== false) {
          const usersData = data.data || data
          setUsers(Array.isArray(usersData) ? usersData : [])
        } else {
          console.error("❌ [Admin Users] Failed to fetch users:", data.error || data.message)
        }
      } catch (error) {
        console.error("💥 [Admin Users] Exception fetching users:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return users.filter((user) => {
      const matchesRole = roleFilter === "all" || user.role === roleFilter

      if (!query) return matchesRole

      const haystack = [user.name, user.email, user.phone]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()

      return matchesRole && haystack.includes(query)
    })
  }, [users, searchQuery, roleFilter])

  const totalAdmins = useMemo(
    () => users.filter((user) => user.role?.toLowerCase() === "admin").length,
    [users],
  )

  const totalCustomers = useMemo(
    () => users.filter((user) => user.role?.toLowerCase() === "user").length,
    [users],
  )

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="bg-white rounded-lg p-6">
            <div className="bg-gray-200 h-10 rounded mb-4"></div>
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-10 bg-gray-100 rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Users</h1>
          <p className="text-gray-600">
            View your customers and admins, search by name or email, and quickly see key details.
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg border shadow-sm p-4 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Total Users</div>
            <div className="text-2xl font-semibold text-gray-900">{users.length}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
            <UserCheck className="w-5 h-5 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border shadow-sm p-4 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Customers</div>
            <div className="text-2xl font-semibold text-gray-900">{totalCustomers}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
            <UserCheck className="w-5 h-5 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg border shadow-sm p-4 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Admins</div>
            <div className="text-2xl font-semibold text-gray-900">{totalAdmins}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
            <UserX className="w-5 h-5 text-orange-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        {/* Filters */}
        <div className="p-6 border-b flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 w-full md:w-auto"
          >
            <option value="all">All roles</option>
            <option value="user">Customers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        {/* Users table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Orders
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{user.name || "Unnamed"}</div>
                    <div className="text-xs text-gray-500 truncate max-w-xs">{user.id}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{user.email}</div>
                    <div className="text-sm text-gray-500">{user.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-purple-50 text-purple-700 border border-purple-200"
                          : "bg-green-50 text-green-700 border border-green-200"
                      }`}
                    >
                      {user.role === "admin" ? "Admin" : "Customer"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString() +
                        " " +
                        new Date(user.createdAt).toLocaleTimeString()
                      : "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    {typeof user.orderCount === "number" ? user.orderCount : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <UserX className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-600">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}

