import type { Coordinates, InterventionId } from '../types.js'

const effects: Record<InterventionId, { cooling: number; cost: string; feasibility: string; assumption: string }> = {
  trees: { cooling: 2.8, cost: 'medium', feasibility: 'high', assumption: 'Suitable planting area and sustained canopy growth are assumed.' },
  cool_roof: { cooling: 2.1, cost: 'low', feasibility: 'high', assumption: 'Eligible roofs can receive a high-reflectance coating.' },
  green_roof: { cooling: 1.4, cost: 'high', feasibility: 'medium', assumption: 'Buildings are structurally suitable and can be maintained.' },
  albedo: { cooling: 1.8, cost: 'low', feasibility: 'medium', assumption: 'Reflective paving can be applied without changing land use.' },
  water: { cooling: 1.1, cost: 'high', feasibility: 'low', assumption: 'Water supply and ongoing management are available.' },
}

export function simulateScenario(coordinates: Coordinates, intervention: InterventionId) {
  const effect = effects[intervention]
  const locationFactor = 1 + Math.abs(coordinates.latitude - 27) / 100
  const cooling = Number((effect.cooling * locationFactor).toFixed(2))
  return {
    baseline: { metric: 'modeled LST', value: null, unit: '°C', status: 'not available from satellite observation' },
    scenario: { metric: 'modeled LST', value: null, unit: '°C', status: 'estimate only' },
    estimatedEffect: { coolingReduction: cooling, unit: '°C', status: 'estimated' },
    cost: effect.cost,
    feasibility: effect.feasibility,
    assumptions: [effect.assumption, 'This is a simplified demo relationship, not a measured outcome.'],
    uncertainty: { status: 'high', reason: 'No trained model or satellite observation is connected in this demo adapter.' },
    status: 'estimated',
  }
}

export { effects }
