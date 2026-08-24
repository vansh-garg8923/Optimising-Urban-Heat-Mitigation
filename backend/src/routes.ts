import { Router } from 'express'
import { z } from 'zod'
import { searchLocations, getPresetLocations } from './services/locationService.js'
import { getCurrentWeather } from './services/weatherService.js'
import { analyzeLocationData, calculateEnvironmentalFeatures } from './services/aiService.js'
import { simulateScenario } from './services/scenarioService.js'
import { optimizeInterventions } from './services/optimizerService.js'
import type { LocationInfo } from './types.js'

const router = Router()

const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

const analyzeSchema = z.object({
  location: z.string().trim().min(1).optional(),
  name: z.string().trim().optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  zone: z.string().optional(),
  country: z.string().optional(),
  admin1: z.string().optional(),
  population: z.number().optional(),
  elevation: z.number().optional(),
}).refine(
  (body) => body.location || body.name || (body.latitude !== undefined && body.longitude !== undefined),
  { message: 'Provide a location name or coordinates (latitude, longitude).' }
)

const scenarioSchema = z.object({
  location: coordinatesSchema,
  intervention: z.enum(['trees', 'cool_roof', 'green_roof', 'albedo', 'water']),
  parameters: z.object({
    coverageRatio: z.number().min(0.05).max(1.0).optional(),
    intensity: z.number().optional(),
    baselineLst: z.number().optional(),
  }).optional(),
})

const optimizeSchema = z.object({
  location: coordinatesSchema,
  zone: z.string().optional(),
  constraints: z.record(z.string(), z.unknown()).optional(),
  weights: z.object({
    cooling: z.number().min(0).max(10).default(1),
    exposure: z.number().min(0).max(10).default(1),
    feasibility: z.number().min(0).max(10).default(1),
    cost: z.number().min(0).max(10).default(1),
  }).optional(),
})

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'HeatShield AI Core Backend',
    version: '1.2.0',
    timestamp: new Date().toISOString(),
  })
})

router.get('/locations/search', async (req, res, next) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q : ''
    const results = await searchLocations(query)
    res.json({ results })
  } catch (error) {
    next(error)
  }
})

router.get('/locations/presets', (_req, res) => {
  res.json({ presets: getPresetLocations() })
})

router.post('/analyze', async (req, res, next) => {
  try {
    const input = analyzeSchema.parse(req.body)
    
    let lat = input.latitude
    let lon = input.longitude
    let name = input.name || input.location || ''

    // If coordinates are missing, resolve from geocoding
    if (lat === undefined || lon === undefined) {
      const found = await searchLocations(name)
      if (found.length > 0) {
        lat = found[0].latitude
        lon = found[0].longitude
        if (!name) name = found[0].name
      } else {
        lat = 28.9845
        lon = 77.7064
        name = name || 'Meerut, Uttar Pradesh, India'
      }
    }

    const locationInfo: LocationInfo = {
      name: name || `${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E`,
      latitude: lat,
      longitude: lon,
      zone: input.zone || `Priority Zone - ${name.split(',')[0]}`,
      country: input.country,
      admin1: input.admin1,
      population: input.population,
      elevation: input.elevation,
    }

    const weather = await getCurrentWeather({ latitude: lat, longitude: lon })
    const analysis = analyzeLocationData(locationInfo, weather)

    res.json(analysis)
  } catch (error) {
    next(error)
  }
})

router.post('/scenario', async (req, res, next) => {
  try {
    const input = scenarioSchema.parse(req.body)
    let baselineLst = input.parameters?.baselineLst
    if (baselineLst === undefined) {
      const weather = await getCurrentWeather(input.location)
      const features = calculateEnvironmentalFeatures(input.location, weather)
      baselineLst = features.lst
    }
    const result = simulateScenario(input.location, input.intervention, {
      ...input.parameters,
      baselineLst,
    })
    res.json(result)
  } catch (error) {
    next(error)
  }
})

router.post('/optimize', (req, res, next) => {
  try {
    const input = optimizeSchema.parse(req.body)
    const result = optimizeInterventions(input.location, input.weights, input.zone)
    res.json(result)
  } catch (error) {
    next(error)
  }
})

export default router
