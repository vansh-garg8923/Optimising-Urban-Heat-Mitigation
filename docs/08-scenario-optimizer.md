# HeatShield AI — Scenario Engine and Optimizer

## 1. Purpose
Move from heat-risk detection to actionable intervention planning.

## 2. Supported Interventions
The project identifies:
- Trees
- Cool roofs
- Green roofs
- Increased albedo
- Water

## 3. Scenario Flow

```text
Current Location
 ↓
Baseline Features/Risk
 ↓
Select Intervention
 ↓
Modify relevant scenario variables
 ↓
Estimate resulting heat condition
 ↓
Compare with baseline
 ↓
Report estimated effect
```

## 4. Scenario Output
For every scenario, return:
- intervention,
- baseline value,
- estimated scenario value,
- estimated cooling/effect,
- cost category/value if available,
- feasibility,
- assumptions,
- uncertainty/limitations.

## 5. Physics-Guided Requirement
Scenario effects should use documented relationships or assumptions rather than arbitrary random numbers.

If the MVP uses simplified equations or heuristics, explicitly label the result as an estimate and document the assumptions.

## 6. Optimization Objective
Rank interventions according to:
- Cooling
- Cost
- Feasibility
- Population Exposure

## 7. Suggested Conceptual Scoring

The implementation may use a normalized weighted score:

```text
Priority Score =
  w1 × Cooling Score
+ w2 × Exposure Score
+ w3 × Feasibility Score
- w4 × Cost Score
```

The weights must be configurable and documented.

This is a decision-support score, not a universal scientific truth.

## 8. Constraints
Potential constraints:
- available intervention area,
- maximum budget,
- feasibility,
- land-use restrictions,
- population exposure,
- intervention-specific requirements.

Only implement constraints that can be supported by available data.

## 9. Recommendation
The optimizer should answer:

### WHERE
Which location/zone has priority?

### WHAT
Which intervention is preferred?

### WHY
Which factors drove the recommendation?

### EFFECT
What estimated change is expected?

## 10. Example Output

```text
Priority Zone: Zone A
Recommended Intervention: Trees

Reason:
- high heat risk
- low vegetation
- high exposure
- acceptable feasibility

Estimated effect:
- reduction in modeled heat indicator: X
- exposure improvement: Y

Status:
Scenario estimate — not a measured outcome
```

Replace X/Y only with actual calculated values.
