import { config } from '../config.js'
import type { Coordinates } from '../types.js'

export async function getCurrentWeather(coordinates: Coordinates): Promise<Record<string, unknown>> {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({ latitude: String(coordinates.latitude), longitude: String(coordinates.longitude), current: 'temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m', timezone: 'auto' }).toString()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), config.openMeteoTimeoutMs)

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`Open-Meteo responded ${response.status}`)
    const payload = await response.json() as { current?: Record<string, unknown>; current_units?: Record<string, unknown> }
    return { status: 'available', source: 'Open-Meteo', current: payload.current ?? {}, units: payload.current_units ?? {} }
  } catch {
    return { status: 'unavailable', source: 'Open-Meteo', current: null, limitation: 'Weather provider did not respond within the configured timeout.' }
  } finally {
    clearTimeout(timeout)
  }
}
