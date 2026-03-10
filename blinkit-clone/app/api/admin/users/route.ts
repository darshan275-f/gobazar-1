import { NextRequest, NextResponse } from "next/server"
import { BACKEND_URL } from "@/lib/api-config"

export async function GET(request: NextRequest) {
  try {
    console.log("📊 [Admin Users API] Fetching users")

    const authHeader = request.headers.get("authorization")

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (authHeader) {
      headers["Authorization"] = authHeader
    }

    const url = `${BACKEND_URL}/api/admin/users`

    const response = await fetch(url, {
      method: "GET",
      headers,
    })

    if (!response.ok) {
      let errorData: any = null
      try {
        errorData = await response.json()
      } catch {
        // ignore JSON parse errors
      }
      console.error("❌ [Admin Users API] Backend error:", errorData || response.statusText)
      return NextResponse.json(
        { success: false, error: "Failed to fetch users" },
        { status: response.status },
      )
    }

    const data = await response.json()
    console.log(
      "✅ [Admin Users API] Users fetched:",
      Array.isArray(data?.data) ? data.data.length : Array.isArray(data) ? data.length : 0,
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error("💥 [Admin Users API] Exception:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    )
  }
}

