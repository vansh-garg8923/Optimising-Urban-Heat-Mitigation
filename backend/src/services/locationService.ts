import { config } from '../config.js'
import type { LocationInfo } from '../types.js'

const PRESET_LOCATIONS: LocationInfo[] = [
  { name: 'Meerut, Uttar Pradesh, India', latitude: 28.9845, longitude: 77.7064, admin1: 'Uttar Pradesh', country: 'India', population: 1223184, zone: 'Priority Zone A - Central Commercial' },
  { name: 'New Delhi, Delhi, India', latitude: 28.6139, longitude: 77.2090, admin1: 'Delhi', country: 'India', population: 16787941, zone: 'Priority Zone B - Dense Urban Core' },
  { name: 'Noida, Uttar Pradesh, India', latitude: 28.5355, longitude: 77.3910, admin1: 'Uttar Pradesh', country: 'India', population: 637272, zone: 'Priority Zone C - Industrial Corridor' },
  { name: 'Lucknow, Uttar Pradesh, India', latitude: 26.8467, longitude: 80.9462, admin1: 'Uttar Pradesh', country: 'India', population: 2817105, zone: 'Priority Zone D - Historic District' },
  { name: 'Jaipur, Rajasthan, India', latitude: 26.9124, longitude: 75.7873, admin1: 'Rajasthan', country: 'India', population: 3046163, zone: 'Priority Zone E - Arid Urban Basin' },
  { name: 'Mumbai, Maharashtra, India', latitude: 19.0760, longitude: 72.8777, admin1: 'Maharashtra', country: 'India', population: 12442373, zone: 'Priority Zone F - Coastal High-Density' },
  { name: 'Bengaluru, Karnataka, India', latitude: 12.9716, longitude: 77.5946, admin1: 'Karnataka', country: 'India', population: 8443675, zone: 'Priority Zone G - Tech Corridor' },
]

export async function searchLocations(query: string): Promise<LocationInfo[]> {
  const trimmed = query.trim()
  if (!trimmed) return PRESET_LOCATIONS.slice(0, 5)

  // Check if query is coordinates formatted like "28.98, 77.70"
  const coordMatch = trimmed.match(/^([-+]?\d{1,2}(?:\.\d+)?)\s*[,/ ]\s*([-+]?\d{1,3}(?:\.\d+)?)$/)
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1])
    const lon = parseFloat(coordMatch[2])
    if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
      return [{
        name: `Custom Location (${lat.toFixed(4)}°, ${lon.toFixed(4)}°)`,
        latitude: lat,
        longitude: lon,
        zone: 'Custom Analyzed Zone',
      }]
    }
  }

  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
    url.search = new URLSearchParams({
      name: trimmed,
      count: '8',
      language: 'en',
      format: 'json',
    }).toString()

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), config.openMeteoTimeoutMs || 5000)

    const response = await fetch(url.toString(), { signal: controller.signal })
    clearTimeout(timeout)

    if (response.ok) {
      const data = await response.json() as {
        results?: Array<{
          name: string
          latitude: number
          longitude: number
          elevation?: number
          admin1?: string
          admin2?: string
          country?: string
          population?: number
        }>
      }

      if (data.results && data.results.length > 0) {
        return data.results.map((item, idx) => {
          const parts = [item.name, item.admin1, item.country].filter(Boolean)
          const fullName = parts.join(', ')
          return {
            name: fullName,
            latitude: item.latitude,
            longitude: item.longitude,
            elevation: item.elevation,
            country: item.country,
            admin1: item.admin1,
            admin2: item.admin2,
            population: item.population,
            zone: `Zone ${String.fromCharCode(65 + (idx % 26))} - ${item.name}`,
          }
        })
      }
    }
  } catch (error) {
    console.warn('Geocoding search failed or timed out, using fallback presets:', error instanceof Error ? error.message : error)
  }

  // Fallback matching from local presets
  const filtered = PRESET_LOCATIONS.filter((loc) =>
    loc.name.toLowerCase().includes(trimmed.toLowerCase()) ||
    trimmed.toLowerCase().includes(loc.name.split(',')[0].toLowerCase())
  )

  return filtered.length > 0 ? filtered : PRESET_LOCATIONS.slice(0, 4)
}

export function getPresetLocations(): LocationInfo[] {
  return PRESET_LOCATIONS
}
