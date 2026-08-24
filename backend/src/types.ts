export type InterventionId = 'trees' | 'cool_roof' | 'green_roof' | 'albedo' | 'water'

export type Coordinates = { latitude: number; longitude: number }

export type AnalysisResult = {
  location: { name: string } & Coordinates
  risk: { category: 'low' | 'medium' | 'high' | 'unknown'; value: number | null; unit: string | null }
  features: { lst: number | null; ndvi: number | null; ndwi: number | null; ndbi: number | null }
  weather: Record<string, unknown>
  explanations: Array<{ feature: string; contribution: number; direction: string; source: string }>
  dataQuality: { status: string; source: string; timestamp: string; limitations: string[] }
  model: { status: string; name: string; version: string; isDemo: boolean }
}
