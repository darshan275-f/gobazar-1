"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

import { Plus, Edit, Trash2, GripVertical } from "lucide-react"

import type { Category } from "@/types"

export default function AdminCategoriesPage() {

  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [open, setOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  const [form, setForm] = useState({
    name: "",
    slug: "",
    image: "",
  })

  useEffect(() => {
    loadCategories()
  }, [])

  async function loadCategories() {
    try {
      const res = await fetch("/api/categories")
      const result = await res.json()

      const list = result.data || result

      setCategories(
        (Array.isArray(list) ? list : []).sort(
          (a: Category, b: Category) => (a.order ?? 0) - (b.order ?? 0)
        )
      )
    } catch (error) {
      console.error("Failed to fetch categories", error)
      setCategories([])
    } finally {
      setLoading(false)
    }
  }

  function withAuthHeaders() {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("auth-token")
        : null

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (!token) {
      console.warn('⚠️ [Categories Page] No auth token found in localStorage')
    } else {
      console.log('✅ [Categories Page] Token found, length:', token.length)
      headers["Authorization"] = `Bearer ${token}`
    }

    return headers
  }

  function openAddModal() {
    setEditingCategory(null)

    setForm({
      name: "",
      slug: "",
      image: "",
    })

    setOpen(true)
  }

  function openEditModal(category: Category) {
    setEditingCategory(category)

    setForm({
      name: category.name,
      slug: category.slug,
      image: category.image || "",
    })

    setOpen(true)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit() {
    try {
      setSaving(true)

      const url = editingCategory
        ? `/api/admin/categories?id=${editingCategory.id}`
        : "/api/admin/categories"

      const method = editingCategory ? "PUT" : "POST"
      const headers = withAuthHeaders()
      
      console.log('📝 Sending request to:', url)
      console.log('📝 Headers:', headers)
      console.log('📝 Body:', { ...form, order: editingCategory?.order ?? categories.length + 1 })

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify({
          ...form,
          order: editingCategory?.order ?? categories.length + 1,
        }),
      })

      const data = await res.json()
      
      console.log('📝 Response status:', res.status)
      console.log('📝 Response data:', data)

      if (!res.ok) {
        const errorMsg = data.message || data.error || `Error: ${res.status}`
        console.error('❌ Error:', errorMsg)
        alert(errorMsg)
        return
      }

      setOpen(false)
      loadCategories()
      alert("Category " + (editingCategory ? "updated" : "created") + " successfully!")

    } catch (err) {
      console.error('❌ Exception:', err)
      alert("Something went wrong: " + (err instanceof Error ? err.message : "Unknown error"))
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteCategory(category: Category) {

    const confirmed = confirm(
      `Delete category "${category.name}"?`
    )

    if (!confirmed) return

    try {

      setSaving(true)

      const res = await fetch(
        `/api/admin/categories?id=${category.id}`,
        {
          method: "DELETE",
          headers: withAuthHeaders(),
        }
      )

      const data = await res.json()

      if (!res.ok) {
        alert(data.message || "Delete failed")
        return
      }

      setCategories(prev =>
        prev.filter(c => c.id !== category.id)
      )

    } catch (err) {
      alert("Failed to delete category")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 text-gray-500">
        Loading categories...
      </div>
    )
  }

  return (
    <div className="p-8">

      <div className="flex items-center justify-between mb-8">

        <div>
          <h1 className="text-3xl font-bold mb-2">
            Categories
          </h1>
          <p className="text-gray-600">
            Manage product categories
          </p>
        </div>

        <Button
          className="bg-green-600 hover:bg-green-700"
          onClick={openAddModal}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>

      </div>

      <div className="bg-white rounded-lg border p-6">

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">

          {categories.map(category => (

            <div
              key={category.id}
              className="border rounded-lg p-4 hover:shadow-md transition"
            >

              <div className="flex justify-between items-center mb-3">

                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <GripVertical size={14} />
                  #{category.order}
                </div>

                <div className="flex gap-1">

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditModal(category)}
                  >
                    <Edit size={14} />
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600"
                    onClick={() => handleDeleteCategory(category)}
                  >
                    <Trash2 size={14} />
                  </Button>

                </div>

              </div>

              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">

                <Image
                  src={category.image || "/placeholder.svg"}
                  alt={category.name}
                  width={200}
                  height={200}
                  className="w-full h-full object-cover"
                />

              </div>

              <h3 className="text-sm font-semibold text-center">
                {category.name}
              </h3>

              <p className="text-xs text-gray-500 text-center">
                /{category.slug}
              </p>

            </div>

          ))}

        </div>

      </div>

      {/* MODAL */}

      <Dialog open={open} onOpenChange={setOpen}>

        <DialogContent className="bg-white">

          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">

            <div>
              <Label>Name</Label>
              <Input
                name="name"
                value={form.name}
                onChange={handleChange}
              />
            </div>

            <div>
              <Label>Slug</Label>
              <Input
                name="slug"
                value={form.slug}
                onChange={handleChange}
              />
            </div>

            <div>
              <Label>Image URL</Label>
              <Input
                name="image"
                value={form.image}
                onChange={handleChange}
              />
            </div>

          </div>

          <DialogFooter>

            <Button
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Category"}
            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

    </div>
  )
}