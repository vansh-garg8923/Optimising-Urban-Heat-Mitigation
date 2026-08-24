import type { Coordinates, InterventionId, OptimizationRankingItem, OptimizationResult, OptimizerWeights } from '../types.js'
import { INTERVENTION_PROFILES, simulateScenario } from './scenarioService.js'

const ALL_INTERVENTIONS: InterventionId[] = ['trees', 'cool_roof', 'albedo', 'green_roof', 'water']

const COST_SCORE_MAP: Record<string, number> = {
  Low: 0.2,
  Medium: 0.55,
  High: 0.9,
}

export function optimizeInterventions(
  coordinates: Coordinates,
  customWeights?: Partial<OptimizerWeights>,
  zoneName?: string
): OptimizationResult {
  const weights: OptimizerWeights = {
    cooling: customWeights?.cooling ?? 1.0,
    exposure: customWeights?.exposure ?? 1.0,
    feasibility: customWeights?.feasibility ?? 1.0,
    cost: customWeights?.cost ?? 1.0,
  }

  // Location-based exposure proxy (higher near equator/central plains)
  const exposureLevel = Math.min(1.0, 0.65 + Math.abs(coordinates.latitude - 25) * 0.015)
  const exposureCategory = exposureLevel > 0.75 ? 'High' : exposureLevel > 0.5 ? 'Medium' : 'Low'

  const rankings: OptimizationRankingItem[] = ALL_INTERVENTIONS.map((id) => {
    const profile = INTERVENTION_PROFILES[id]
    const sim = simulateScenario(coordinates, id, { coverageRatio: 0.6 })
    const coolingDelta = sim.estimatedEffect.coolingReduction

    // Normalized components
    const normCooling = Math.min(1.0, coolingDelta / 3.5)
    const normExposure = exposureLevel
    const normFeasibility = profile.feasibilityScore
    const normCost = COST_SCORE_MAP[profile.cost] ?? 0.5

    // Multi-criteria score calculation
    const weightedSum =
      (weights.cooling * normCooling * 40) +
      (weights.exposure * normExposure * 25) +
      (weights.feasibility * normFeasibility * 25) -
      (weights.cost * normCost * 15)

    const finalScore = Math.max(15, Math.min(98, Math.round(weightedSum + 20)))

    // Generate dynamic reasons
    const reasons: string[] = []
    if (coolingDelta >= 2.4) reasons.push('High cooling potential')
    else reasons.push('Moderate cooling yield')

    if (profile.feasibility === 'High') reasons.push('Immediate municipal feasibility')
    else if (profile.feasibility === 'Medium') reasons.push('Requires moderate site retrofitting')
    else reasons.push('High infrastructure and maintenance demand')

    if (profile.cost === 'Low') reasons.push('High return on budget investment')

    return {
      rank: 0,
      intervention: id,
      label: profile.label,
      score: finalScore,
      cooling: `−${coolingDelta.toFixed(1)}°C`,
      coolingValue: coolingDelta,
      cost: profile.cost,
      feasibility: profile.feasibility,
      populationExposure: exposureCategory,
      reason: reasons.slice(0, 2).join(' + '),
      highlights: [
        `Cooling yield: −${coolingDelta.toFixed(1)}°C at 60% coverage`,
        `Feasibility: ${profile.feasibility} (${Math.round(profile.feasibilityScore * 100)}%)`,
        `Estimated cost tier: ${profile.cost} (${profile.costEstimate})`,
      ],
    }
  })

  // Sort descending by score
  rankings.sort((a, b) => b.score - a.score)
  rankings.forEach((item, idx) => {
    item.rank = idx + 1
  })

  const top = rankings[0]
  const zone = zoneName || `Priority Zone (${coordinates.latitude.toFixed(2)}°N, ${coordinates.longitude.toFixed(2)}°E)`

  return {
    recommendations: rankings,
    topRecommendation: {
      where: zone,
      what: top.label,
      interventionId: top.intervention,
      why: `${top.reason}. Maximizes thermal comfort under current weighted priorities.`,
      estimatedEffect: `${top.cooling} modeled LST reduction`,
      coolingDelta: top.coolingValue,
      confidence: 'Multi-criteria decision optimal',
    },
    weightsApplied: weights,
    timestamp: new Date().toISOString(),
  }
}
