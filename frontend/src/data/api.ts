export type InterventionId = 'trees' | 'cool_roof' | 'green_roof' | 'albedo' | 'water'

export type LocationInfo = {
  name: string
  latitude: number
  longitude: number
  elevation?: number
  country?: string
  admin1?: string
  admin2?: string
  population?: number
  zone?: string
}

export type EnvironmentalFeatures = {
  lst: number
  ndvi: number
  ndwi: number
  ndbi: number
  albedo: number
  solarRadiation: number
  urbanHeatIslandIntensity: number
}

export type WeatherData = {
  status: 'available' | 'unavailable' | 'partial'
  source: string
  timestamp: string
  current: {
    temperature: number
    apparentTemperature: number
    relativeHumidity: number
    windSpeed: number
    cloudCover: number
    solarRadiation: number
    weatherCode: number
    weatherDescription: string
  } | null
  units: {
    temperature: string
    apparentTemperature: string
    relativeHumidity: string
    windSpeed: string
    solarRadiation: string
  }
}

export type ExplanationDriver = {
  feature: string
  detail: string
  contribution: number
  direction: 'increases risk' | 'may reduce risk'
  tone: 'hot' | 'orange' | 'yellow' | 'teal' | 'cool'
  source: string
}

export type AnalysisResult = {
  location: LocationInfo
  risk: {
    category: 'low' | 'medium' | 'high' | 'extreme' | 'unknown'
    value: number
    unit: string
    score: number
    confidence: string
  }
  features: EnvironmentalFeatures
  weather: WeatherData
  explanations: ExplanationDriver[]
  dataQuality: {
    status: string
    source: string
    timestamp: string
    limitations: string[]
  }
  model: {
    status: string
    name: string
    version: string
    isDemo: boolean
    methodology: string
  }
}

export type ScenarioResult = {
  intervention: InterventionId
  label: string
  description: string
  baseline: {
    metric: string
    value: number
    unit: string
  }
  scenario: {
    metric: string
    value: number
    unit: string
  }
  estimatedEffect: {
    coolingReduction: number
    apparentTempReduction: number
    unit: string
    status: 'estimated'
  }
  coverageRatio: number
  cost: 'Low' | 'Medium' | 'High'
  costEstimate: string
  feasibility: 'Low' | 'Medium' | 'High'
  feasibilityScore: number
  assumptions: string[]
  uncertainty: {
    status: 'low' | 'medium' | 'high'
    reason: string
  }
  status: 'estimated'
}

export type OptimizerWeights = {
  cooling: number
  exposure: number
  feasibility: number
  cost: number
}

export type OptimizationRankingItem = {
  rank: number
  intervention: InterventionId
  label: string
  score: number
  cooling: string
  coolingValue: number
  cost: 'Low' | 'Medium' | 'High'
  feasibility: 'Low' | 'Medium' | 'High'
  populationExposure: 'Low' | 'Medium' | 'High'
  reason: string
  highlights: string[]
}

export type OptimizationResult = {
  recommendations: OptimizationRankingItem[]
  topRecommendation: {
    where: string
    what: string
    interventionId: InterventionId
    why: string
    estimatedEffect: string
    coolingDelta: number
    confidence: string
  }
  weightsApplied: OptimizerWeights
  timestamp: string
}

// API functions
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch('/api/health')
    return res.ok
  } catch {
    return false
  }
}

export async function searchLocationsApi(query: string): Promise<LocationInfo[]> {
  try {
    const res = await fetch(`/api/locations/search?q=${encodeURIComponent(query)}`)
    if (!res.ok) throw new Error('Location search failed')
    const data = await res.json()
    return data.results || []
  } catch (error) {
    console.warn('searchLocationsApi error:', error)
    return []
  }
}

export async function analyzeLocationApi(location: Partial<LocationInfo>): Promise<AnalysisResult> {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(location),
  })
  if (!res.ok) throw new Error(`Analysis service error (${res.status})`)
  return res.json()
}

export async function simulateScenarioApi(
  location: { latitude: number; longitude: number },
  intervention: InterventionId,
  coverageRatio: number = 0.6,
  baselineLst?: number
): Promise<ScenarioResult> {
  const res = await fetch('/api/scenario', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location,
      intervention,
      parameters: { coverageRatio, baselineLst },
    }),
  })
  if (!res.ok) throw new Error(`Scenario service error (${res.status})`)
  return res.json()
}

export async function optimizeInterventionsApi(
  location: { latitude: number; longitude: number },
  weights?: Partial<OptimizerWeights>,
  zone?: string
): Promise<OptimizationResult> {
  const res = await fetch('/api/optimize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location,
      weights,
      zone,
    }),
  })
  if (!res.ok) throw new Error(`Optimization service error (${res.status})`)
  return res.json()
}
