import type { Coordinates, InterventionId, ScenarioParams, ScenarioResult } from '../types.js'
import { calculateEnvironmentalFeatures } from './aiService.js'

interface InterventionProfile {
  label: string
  description: string
  maxCooling: number // at 100% coverage (°C)
  cost: 'Low' | 'Medium' | 'High'
  costEstimate: string
  feasibility: 'Low' | 'Medium' | 'High'
  feasibilityScore: number
  assumptions: string[]
}

export const INTERVENTION_PROFILES: Record<InterventionId, InterventionProfile> = {
  trees: {
    label: 'Urban Tree Canopy Expansion',
    description: 'Planting native shade trees along pedestrian corridors, roadways, and open public plazas.',
    maxCooling: 3.8,
    cost: 'Medium',
    costEstimate: '₹800 – ₹1,500 per sapling (inclusive of 3-year maintenance)',
    feasibility: 'High',
    feasibilityScore: 0.88,
    assumptions: [
      'Assumes native drought-resistant species with mature canopy diameter of 6–8 meters.',
      'Includes continuous soil hydration and root-zone protection along right-of-way.',
      'Full thermal benefits realize progressively as canopy density reaches >40%.',
    ],
  },
  cool_roof: {
    label: 'High-Albedo Cool Roof Coating',
    description: 'Applying elastomeric high-reflectance (SRI ≥ 82) coatings to commercial and residential flat roofs.',
    maxCooling: 3.0,
    cost: 'Low',
    costEstimate: '₹35 – ₹70 per sq. ft.',
    feasibility: 'High',
    feasibilityScore: 0.92,
    assumptions: [
      'Assumes solar reflectance index (SRI) ≥ 82 applied to at least 60% of available roof area.',
      'Does not require structural reinforcement of existing slab structures.',
      'Requires periodic washing to maintain high surface albedo.',
    ],
  },
  green_roof: {
    label: 'Extensive Vegetated Green Roofs',
    description: 'Installing lightweight sedum and grass rooftop ecosystems for latent heat dissipation.',
    maxCooling: 2.2,
    cost: 'High',
    costEstimate: '₹350 – ₹600 per sq. ft.',
    feasibility: 'Medium',
    feasibilityScore: 0.65,
    assumptions: [
      'Requires structural load assessment (minimum 70–120 kg/m² additional dead load).',
      'Assumes integrated drip irrigation system and root-barrier membrane.',
      'Provides additional building energy insulation and storm-water attenuation.',
    ],
  },
  albedo: {
    label: 'Reflective Cool Pavements',
    description: 'Resurfacing asphalt parking lots and roadways with high-albedo coatings and permeable light concrete.',
    maxCooling: 2.5,
    cost: 'Low',
    costEstimate: '₹50 – ₹110 per sq. ft.',
    feasibility: 'Medium',
    feasibilityScore: 0.75,
    assumptions: [
      'Applies high-reflectance sealants with initial solar reflectance ≥ 0.40.',
      'Maintains anti-glare safety specifications for vehicular transit lanes.',
      'Reduces nocturnal surface heat re-radiation by up to 35%.',
    ],
  },
  water: {
    label: 'Urban Water Retention & Misting',
    description: 'Restoring retention ponds, permeable swales, and high-efficiency evaporative misting corridors.',
    maxCooling: 1.8,
    cost: 'High',
    costEstimate: '₹12,00,000 – ₹35,00,000 per municipal installation',
    feasibility: 'Low',
    feasibilityScore: 0.45,
    assumptions: [
      'Requires continuous access to treated recycled/greywater supply.',
      'Optimal performance during periods of low-to-moderate ambient humidity (<60%).',
      'Requires municipal maintenance and anti-vector mosquito control.',
    ],
  },
}

export function simulateScenario(
  coordinates: Coordinates,
  intervention: InterventionId,
  parameters: ScenarioParams = {}
): ScenarioResult {
  const profile = INTERVENTION_PROFILES[intervention] || INTERVENTION_PROFILES.trees
  const coverage = Math.max(0.1, Math.min(1.0, parameters.coverageRatio ?? 0.6))

  // Estimate baseline features for coordinates
  const dummyWeather = {
    status: 'partial' as const,
    source: 'baseline',
    timestamp: new Date().toISOString(),
    current: {
      temperature: 30.0,
      apparentTemperature: 35.0,
      relativeHumidity: 60,
      windSpeed: 4.0,
      cloudCover: 20,
      solarRadiation: 650,
      weatherCode: 0,
      weatherDescription: 'Clear',
    },
    units: {
      temperature: '°C',
      apparentTemperature: '°C',
      relativeHumidity: '%',
      windSpeed: 'km/h',
      solarRadiation: 'W/m²',
    },
  }
  const features = calculateEnvironmentalFeatures(coordinates, dummyWeather)
  const baselineLst = parameters.baselineLst !== undefined ? parameters.baselineLst : features.lst

  // Non-linear physics curve: Diminishing returns after 75% coverage
  const efficiencyFactor = Math.pow(coverage, 0.85)
  const builtupInfluence = 0.8 + (features.ndbi * 0.4)
  const coolingDelta = Number((profile.maxCooling * efficiencyFactor * builtupInfluence).toFixed(2))

  const scenarioLst = Number((baselineLst - coolingDelta).toFixed(1))
  const apparentTempDrop = Number((coolingDelta * 1.15).toFixed(2))

  return {
    intervention,
    label: profile.label,
    description: profile.description,
    baseline: {
      metric: 'Modeled Land Surface Temperature (LST)',
      value: baselineLst,
      unit: '°C',
    },
    scenario: {
      metric: 'Projected Post-Intervention LST',
      value: scenarioLst,
      unit: '°C',
    },
    estimatedEffect: {
      coolingReduction: coolingDelta,
      apparentTempReduction: apparentTempDrop,
      unit: '°C',
      status: 'estimated',
    },
    coverageRatio: coverage,
    cost: profile.cost,
    costEstimate: profile.costEstimate,
    feasibility: profile.feasibility,
    feasibilityScore: profile.feasibilityScore,
    assumptions: profile.assumptions,
    uncertainty: {
      status: 'medium',
      reason: 'Physics micro-climate simulation based on localized NDBI and solar thermal balance.',
    },
    status: 'estimated',
  }
}
