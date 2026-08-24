import type { AnalysisResult, Coordinates } from '../types.js'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function predictDemoRisk(coordinates: Coordinates): AnalysisResult['risk'] & { features: AnalysisResult['features']; explanations: AnalysisResult['explanations'] } {
  const latitudeSignal = Math.abs(coordinates.latitude - 27) * 0.7
  const longitudeSignal = Math.abs(coordinates.longitude - 78) * 0.25
  const lst = Number((36.2 + latitudeSignal + longitudeSignal).toFixed(1))
  const ndvi = Number(clamp(0.36 - latitudeSignal / 80, 0.12, 0.6).toFixed(2))
  const ndwi = Number(clamp(0.14 - longitudeSignal / 50, 0.03, 0.3).toFixed(2))
  const ndbi = Number(clamp(0.49 + latitudeSignal / 35, 0.25, 0.85).toFixed(2))
  const score = clamp(Math.round(42 + (lst - 35) * 8 + (ndbi - ndvi) * 25), 0, 100)
  const category = score >= 70 ? 'high' : score >= 45 ? 'medium' : 'low'

  return {
    value: lst,
    unit: '°C modeled LST',
    category,
    features: { lst, ndvi, ndwi, ndbi },
    explanations: [
      { feature: 'Built-up density', contribution: Math.round(ndbi * 100), direction: 'increases risk', source: 'demo model explanation' },
      { feature: 'Vegetation coverage', contribution: Math.round((1 - ndvi) * 100), direction: 'increases risk when low', source: 'demo model explanation' },
      { feature: 'Modeled land-surface temperature', contribution: Math.round(lst), direction: 'increases risk', source: 'demo model explanation' },
      { feature: 'Water presence', contribution: Math.round(ndwi * 100), direction: 'may reduce risk', source: 'demo model explanation' },
    ],
  }
}
