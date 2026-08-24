export type InterventionId = 'trees' | 'cool_roof' | 'green_roof' | 'albedo' | 'water'

export type DemoLocation = {
  name: string
  coordinates: string
  latitude: number
  longitude: number
  zone: string
  theme: string
}

export const locationPresets: DemoLocation[] = [
  { name: 'Meerut, Uttar Pradesh', coordinates: '28.9845° N, 77.7064° E', latitude: 28.9845, longitude: 77.7064, zone: 'Priority Zone A', theme: 'meerut' },
  { name: 'New Delhi, Delhi', coordinates: '28.6139° N, 77.2090° E', latitude: 28.6139, longitude: 77.209, zone: 'Priority Zone B', theme: 'delhi' },
  { name: 'Noida, Uttar Pradesh', coordinates: '28.5355° N, 77.3910° E', latitude: 28.5355, longitude: 77.391, zone: 'Priority Zone C', theme: 'noida' },
  { name: 'Lucknow, Uttar Pradesh', coordinates: '26.8467° N, 80.9462° E', latitude: 26.8467, longitude: 80.9462, zone: 'Priority Zone D', theme: 'lucknow' },
]

export const demoAnalysis = {
  location: {
    name: 'Meerut, Uttar Pradesh',
    coordinates: '28.9845° N, 77.7064° E',
    latitude: 28.9845,
    longitude: 77.7064,
  },
  risk: {
    value: '38.6',
    unit: '°C modeled LST',
    category: 'High risk',
    confidence: 'Demo estimate',
  },
  indicators: [
    { label: 'LST', value: '38.6', unit: '°C', tone: 'hot' },
    { label: 'NDVI', value: '0.21', unit: 'index', tone: 'cool' },
    { label: 'NDWI', value: '0.08', unit: 'index', tone: 'water' },
    { label: 'NDBI', value: '0.64', unit: 'index', tone: 'built' },
  ],
  weather: { value: '34°', detail: 'Feels like 39°', label: 'Current weather' },
  updated: 'Analysis prepared 24 Aug 2026 · 09:42 IST',
  dataQuality: 'Partial data',
  sourceNote: 'Demo adapter · Satellite observation unavailable',
  drivers: [
    { label: 'Built-up density', detail: 'NDBI 0.64', contribution: 84, direction: 'Increases risk', tone: 'orange' },
    { label: 'Low vegetation', detail: 'NDVI 0.21', contribution: 67, direction: 'Increases risk', tone: 'yellow' },
    { label: 'Air temperature', detail: '34°C current', contribution: 49, direction: 'Increases risk', tone: 'red' },
    { label: 'Water presence', detail: 'NDWI 0.08', contribution: 22, direction: 'May reduce risk', tone: 'teal' },
  ],
}

export const scenarios: Record<InterventionId, {
  label: string
  shortLabel: string
  effect: string
  cost: string
  feasibility: string
  description: string
  assumption: string
}> = {
  trees: { label: 'Trees', shortLabel: 'Trees', effect: '−2.8°C', cost: 'Medium', feasibility: 'High', description: 'Increase canopy in priority streets', assumption: 'Estimate assumes suitable planting area and sustained canopy growth.' },
  cool_roof: { label: 'Cool roofs', shortLabel: 'Cool roofs', effect: '−2.1°C', cost: 'Low', feasibility: 'High', description: 'Reflective treatment for exposed roofs', assumption: 'Estimate assumes high solar-reflectance roof coating across eligible buildings.' },
  green_roof: { label: 'Green roofs', shortLabel: 'Green roofs', effect: '−1.4°C', cost: 'High', feasibility: 'Medium', description: 'Vegetated roof surface on suitable buildings', assumption: 'Estimate assumes structural suitability, irrigation, and maintenance.' },
  albedo: { label: 'Albedo', shortLabel: 'Albedo', effect: '−1.8°C', cost: 'Low', feasibility: 'Medium', description: 'Lighten high-exposure hard surfaces', assumption: 'Estimate assumes reflective paving can be applied without changing land use.' },
  water: { label: 'Water', shortLabel: 'Water', effect: '−1.1°C', cost: 'High', feasibility: 'Low', description: 'Add or restore water-retaining public space', assumption: 'Estimate assumes water availability and ongoing management.' },
}

export const rankings = [
  { rank: 1, id: 'trees' as InterventionId, score: '86', cooling: '−2.8°C', exposure: 'High', feasibility: 'High', cost: 'Medium', reason: 'High exposure + low vegetation' },
  { rank: 2, id: 'cool_roof' as InterventionId, score: '81', cooling: '−2.1°C', exposure: 'High', feasibility: 'High', cost: 'Low', reason: 'Fast deployment across dense roofs' },
  { rank: 3, id: 'albedo' as InterventionId, score: '73', cooling: '−1.8°C', exposure: 'Medium', feasibility: 'Medium', cost: 'Low', reason: 'Good fit for hardscape corridors' },
  { rank: 4, id: 'green_roof' as InterventionId, score: '59', cooling: '−1.4°C', exposure: 'Medium', feasibility: 'Medium', cost: 'High', reason: 'Limited structural eligibility' },
]
