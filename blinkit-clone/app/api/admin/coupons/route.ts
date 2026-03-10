import { NextRequest, NextResponse } from "next/server"
import { BACKEND_URL } from "@/lib/api-config"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (authHeader) {
      headers["Authorization"] = authHeader
    }

    const response = await fetch(`${BACKEND_URL}/api/admin/coupons`, {
      method: "GET",
      headers,
    })

    const data = await response.json()

    if (!response.ok) {
      console.error("Admin coupons backend error (GET):", data)
      return NextResponse.json({ success: false, error: "Failed to fetch coupons" }, { status: response.status })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Admin coupons API error (GET):", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const body = await request.json()

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (authHeader) {
      headers["Authorization"] = authHeader
    }

    const response = await fetch(`${BACKEND_URL}/api/admin/coupons`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error("Admin coupons backend error (POST):", data)
      return NextResponse.json(data, { status: response.status })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Admin coupons API error (POST):", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    const body = await request.json()

    if (!id) {
      return NextResponse.json({ success: false, error: "Coupon ID is required" }, { status: 400 })
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (authHeader) {
      headers["Authorization"] = authHeader
    }

    const response = await fetch(`${BACKEND_URL}/api/admin/coupons/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(body),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error("Admin coupons backend error (PUT):", data)
      return NextResponse.json(data, { status: response.status })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Admin coupons API error (PUT):", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ success: false, error: "Coupon ID is required" }, { status: 400 })
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (authHeader) {
      headers["Authorization"] = authHeader
    }

    const response = await fetch(`${BACKEND_URL}/api/admin/coupons/${id}`, {
      method: "DELETE",
      headers,
    })

    const data = await response.json()

    if (!response.ok) {
      console.error("Admin coupons backend error (DELETE):", data)
      return NextResponse.json(data, { status: response.status })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Admin coupons API error (DELETE):", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

