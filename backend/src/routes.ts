import { Router } from 'express'
import { z } from 'zod'
import { getCurrentWeather } from './services/weatherService.js'
import { predictDemoRisk } from './services/aiService.js'
import { optimize } from './services/optimizerService.js'
import { simulateScenario } from './services/scenarioService.js'

const coordinatesSchema = z.object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) })
const analyzeSchema = z.object({ location: z.string().trim().min(2).optional(), latitude: z.coerce.number().min(-90).max(90).optional(), longitude: z.coerce.number().min(-180).max(180).optional() }).refine((body) => body.location || (body.latitude !== undefined && body.longitude !== undefined), { message: 'Provide a place name or both latitude and longitude.' })
const scenarioSchema = z.object({ location: coordinatesSchema, intervention: z.enum(['trees', 'cool_roof', 'green_roof', 'albedo', 'water']), parameters: z.record(z.string(), z.unknown()).optional() })
const optimizeSchema = z.object({ location: coordinatesSchema, constraints: z.record(z.string(), z.unknown()).optional(), weights: z.object({ cooling: z.number().default(1), exposure: z.number().default(1), feasibility: z.number().default(1), cost: z.number().default(1) }).optional() })

const router = Router()
const now = () => new Date().toISOString()

router.get('/health', (_request, response) => response.json({ status: 'ok', service: 'heatshield-backend', timestamp: now() }))

router.post('/analyze', async (request, response, next) => {
  try {
    const input = analyzeSchema.parse(request.body)
    const latitude = input.latitude ?? 28.9845
    const longitude = input.longitude ?? 77.7064
    const prediction = predictDemoRisk({ latitude, longitude })
    const weather = await getCurrentWeather({ latitude, longitude })
    response.json({ location: { name: input.location ?? `${latitude}, ${longitude}`, latitude, longitude }, risk: { category: prediction.category, value: prediction.value, unit: prediction.unit }, features: prediction.features, weather, explanations: prediction.explanations, dataQuality: { status: 'partial', source: 'Open-Meteo + demo environmental adapter', timestamp: now(), limitations: ['Satellite observations are unavailable.', 'Environmental features are demo estimates.'] }, model: { status: 'demo', name: 'HeatShield rule-guided inference adapter', version: '0.1.0-demo', isDemo: true } })
  } catch (error) { next(error) }
})

router.post('/scenario', (request, response, next) => { try { const input = scenarioSchema.parse(request.body); response.json(simulateScenario(input.location, input.intervention)) } catch (error) { next(error) } })
router.post('/optimize', (request, response, next) => { try { const input = optimizeSchema.parse(request.body); response.json({ recommendations: optimize(input.location, input.weights) }) } catch (error) { next(error) } })

export default router
