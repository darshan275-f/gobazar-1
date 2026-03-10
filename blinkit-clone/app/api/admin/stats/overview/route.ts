import { NextRequest, NextResponse } from 'next/server'
import { BACKEND_URL } from '@/lib/api-config'

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (authHeader) {
      headers['Authorization'] = authHeader
    }

    const response = await fetch(`${BACKEND_URL}/api/orders/admin/stats/overview`, {
      method: 'GET',
      headers,
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('Admin stats backend error:', data)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch admin stats' },
        { status: response.status }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Admin stats API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

