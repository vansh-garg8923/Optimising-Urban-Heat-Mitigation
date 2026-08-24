import { effects } from './scenarioService.js'
import type { Coordinates, InterventionId } from '../types.js'

const interventions: InterventionId[] = ['trees', 'cool_roof', 'albedo', 'green_roof', 'water']
const feasibilityScore: Record<string, number> = { high: 1, medium: 0.65, low: 0.35 }
const costScore: Record<string, number> = { low: 0.2, medium: 0.55, high: 0.9 }

export function optimize(coordinates: Coordinates, weights = { cooling: 1, exposure: 1, feasibility: 1, cost: 1 }) {
  const exposure = Math.min(1, 0.7 + Math.abs(coordinates.latitude - 27) / 100)
  return interventions.map((intervention) => {
    const item = effects[intervention]
    const score = Math.round((weights.cooling * item.cooling / 2.8 + weights.exposure * exposure + weights.feasibility * feasibilityScore[item.feasibility] - weights.cost * costScore[item.cost]) * 25)
    return { intervention, score, cooling: item.cooling, cost: item.cost, feasibility: item.feasibility, populationExposure: 'high', reason: [item.cooling >= 2 ? 'higher modeled cooling effect' : 'lower modeled cooling effect', exposure > 0.7 ? 'high exposure area' : 'moderate exposure area'], status: 'demo decision-support score' }
  }).sort((a, b) => b.score - a.score).map((item, index) => ({ rank: index + 1, ...item }))
}
