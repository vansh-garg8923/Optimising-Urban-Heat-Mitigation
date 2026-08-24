import type { DemoLocation } from './mockData'

export type AnalyzeResponse = {
  location: { name: string; latitude: number; longitude: number }
  risk: { category: string; value: number | null; unit: string | null }
  dataQuality: { status: string; source: string; timestamp: string; limitations: string[] }
  model: { status: string; isDemo: boolean }
}

export async function analyzeLocation(location: DemoLocation | { name: string; latitude: number; longitude: number }): Promise<AnalyzeResponse> {
  const response = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(location) })
  if (!response.ok) throw new Error('The analysis service is unavailable.')
  return response.json() as Promise<AnalyzeResponse>
}
