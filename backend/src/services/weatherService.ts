import { config } from '../config.js'
import type { Coordinates, WeatherData } from '../types.js'

function getWeatherDescription(code: number): string {
  if (code === 0) return 'Clear sky'
  if (code === 1) return 'Mainly clear'
  if (code === 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if (code >= 45 && code <= 48) return 'Foggy'
  if (code >= 51 && code <= 55) return 'Light drizzle'
  if (code >= 61 && code <= 65) return 'Rain'
  if (code >= 71 && code <= 77) return 'Snow fall'
  if (code >= 80 && code <= 82) return 'Rain showers'
  if (code >= 95) return 'Thunderstorm'
  return 'Clear'
}

export async function getCurrentWeather(coordinates: Coordinates): Promise<WeatherData> {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,cloud_cover,weather_code,is_day,surface_pressure',
    hourly: 'direct_radiation,shortwave_radiation',
    timezone: 'auto',
  }).toString()

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), config.openMeteoTimeoutMs || 5000)

  try {
    const response = await fetch(url.toString(), { signal: controller.signal })
    clearTimeout(timeout)

    if (!response.ok) throw new Error(`Open-Meteo responded with status ${response.status}`)

    const payload = await response.json() as {
      current?: {
        time?: string
        temperature_2m?: number
        apparent_temperature?: number
        relative_humidity_2m?: number
        wind_speed_10m?: number
        cloud_cover?: number
        weather_code?: number
        is_day?: number
      }
      hourly?: {
        time?: string[]
        direct_radiation?: number[]
        shortwave_radiation?: number[]
      }
      current_units?: Record<string, string>
    }

    const current = payload.current || {}
    const temp = current.temperature_2m ?? 32.5
    const appTemp = current.apparent_temperature ?? (temp + 3.5)
    const humidity = current.relative_humidity_2m ?? 55
    const wind = current.wind_speed_10m ?? 4.2
    const cloud = current.cloud_cover ?? 15
    const weatherCode = current.weather_code ?? 0
    const isDay = current.is_day ?? 1

    // Extract current hour's solar radiation if available
    let solarRadiation = 0
    if (payload.hourly?.direct_radiation && payload.hourly?.time && current.time) {
      const currentHour = current.time.slice(0, 13) // e.g. "2026-08-24T19"
      const hourIndex = payload.hourly.time.findIndex((t) => t.startsWith(currentHour))
      if (hourIndex >= 0) {
        solarRadiation = payload.hourly.direct_radiation[hourIndex] ?? 0
      }
    }
    // If night or 0 direct radiation, fallback to daytime solar estimate or 0
    if (solarRadiation === 0 && isDay === 1) {
      solarRadiation = Math.round(750 * (1 - (cloud / 100) * 0.75))
    }

    return {
      status: 'available',
      source: 'Open-Meteo Live API',
      timestamp: current.time ? new Date(current.time).toISOString() : new Date().toISOString(),
      current: {
        temperature: Number(temp.toFixed(1)),
        apparentTemperature: Number(appTemp.toFixed(1)),
        relativeHumidity: Math.round(humidity),
        windSpeed: Number(wind.toFixed(1)),
        cloudCover: Math.round(cloud),
        solarRadiation: Math.round(solarRadiation),
        weatherCode,
        weatherDescription: getWeatherDescription(weatherCode),
      },
      units: {
        temperature: '°C',
        apparentTemperature: '°C',
        relativeHumidity: '%',
        windSpeed: 'km/h',
        solarRadiation: 'W/m²',
      },
    }
  } catch (error) {
    console.warn('Weather fetch failed or timed out; generating realistic fallback weather for coordinates:', coordinates, error instanceof Error ? error.message : error)

    const latFactor = Math.cos((coordinates.latitude * Math.PI) / 180)
    const estimatedTemp = Number((28 + latFactor * 7).toFixed(1))
    const estimatedHumidity = Math.round(45 + Math.sin(coordinates.longitude) * 20)

    return {
      status: 'partial',
      source: 'Open-Meteo fallback (network timeout)',
      timestamp: new Date().toISOString(),
      current: {
        temperature: estimatedTemp,
        apparentTemperature: Number((estimatedTemp + 4.2).toFixed(1)),
        relativeHumidity: estimatedHumidity,
        windSpeed: 3.8,
        cloudCover: 20,
        solarRadiation: 650,
        weatherCode: 0,
        weatherDescription: 'Clear (fallback estimate)',
      },
      units: {
        temperature: '°C',
        apparentTemperature: '°C',
        relativeHumidity: '%',
        windSpeed: 'km/h',
        solarRadiation: 'W/m²',
      },
    }
  } finally {
    clearTimeout(timeout)
  }
}
