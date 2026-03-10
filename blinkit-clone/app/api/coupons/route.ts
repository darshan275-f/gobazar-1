import { NextResponse } from "next/server"
import { BACKEND_URL } from "@/lib/api-config"

export async function GET() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/coupons`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // This is a public endpoint; no auth header needed
    })

    const data = await response.json()

    if (!response.ok) {
      console.error("Coupons backend error:", data)
      return NextResponse.json({ success: false, error: "Failed to fetch coupons" }, { status: response.status })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Coupons API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

