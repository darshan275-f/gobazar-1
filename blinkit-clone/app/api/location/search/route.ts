import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query || query.trim().length < 1) {
      return NextResponse.json(
        {
          success: false,
          error: 'Search query is required',
        },
        { status: 400 }
      )
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      query
    )}&addressdetails=1&limit=5`

    const response = await fetch(url, {
      // Nominatim requires a valid User-Agent string
      headers: {
        'User-Agent': 'GoBazar-App/1.0',
      },
      // Ensure we always hit the network for fresh results
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error(`Nominatim search failed with status ${response.status}`)
    }

    const data = await response.json()

    const locations = (data as any[]).map((item) => {
      const addr = item.address || {}

      const city =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.municipality ||
        addr.locality ||
        addr.county ||
        addr.state_district ||
        ''

      return {
        id: item.place_id?.toString(),
        displayName: item.display_name,
        address: {
          road: addr.road || '',
          suburb: addr.suburb || '',
          city,
          state: addr.state || '',
          postcode: addr.postcode || '',
          country: addr.country || '',
        },
        coordinates: {
          latitude: parseFloat(item.lat),
          longitude: parseFloat(item.lon),
        },
      }
    })

    return NextResponse.json({
      success: true,
      data: locations,
    })
  } catch (error) {
    console.error('Location search API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to search locations',
      },
      { status: 500 }
    )
  }
}

