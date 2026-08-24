# HeatShield AI — Frontend Specification

## 1. Frontend Goal
Create a professional Smart City/GIS analytics dashboard that communicates the Detect → Explain → Simulate → Optimize workflow.

## 2. Suggested Stack
The implementation may use the team's chosen React-based frontend stack. Prefer:
- React
- TypeScript where practical
- component-based architecture
- map library compatible with the selected GIS requirements
- chart library for analytics

The coding agent should inspect the existing project before adding dependencies.

## 3. Main Layout

```text
Header
 ├── HeatShield AI branding
 └── navigation/status

Main Dashboard
 ├── Location Search
 ├── Interactive Map
 ├── Heat Risk Summary
 ├── Environmental Indicators
 ├── Heat Driver Explanation
 ├── Cooling Scenario Controls
 ├── Scenario Results
 ├── Optimization Ranking
 └── Recommended Action
```

## 4. Components

### Location Search
- Place-name search.
- Coordinate support.
- Selected location display.
- Analyze button.

### Map
Display:
- selected location,
- heat-risk layer when available,
- intervention priority zones when available,
- legend,
- zoom controls.

### Heat Risk Card
Show:
- risk category,
- relevant temperature/LST values when available,
- data timestamp,
- uncertainty/quality status.

### Environmental Indicators
Potential indicators:
- LST
- NDVI
- NDWI
- NDBI
- weather variables
- land cover
- urban features

Only show indicators that have actual data.

### Explainability Panel
Show ranked heat drivers.
When SHAP is available:
- feature name,
- contribution,
- direction,
- visualization.

### Scenario Panel
Allow selecting:
- Trees
- Cool roofs
- Green roofs
- Albedo
- Water

### Scenario Results
Show:
- baseline,
- scenario estimate,
- estimated cooling effect,
- assumptions,
- uncertainty where available.

### Optimization Panel
Show ranked interventions with:
- cooling,
- cost,
- feasibility,
- population exposure,
- overall priority.

### Recommendation Panel
Clearly answer:
- WHERE
- WHAT
- WHY
- ESTIMATED EFFECT

## 5. UX Requirements
- Responsive.
- Clear hierarchy.
- Professional dashboard styling.
- Accessible labels.
- Loading skeletons/spinners.
- Error states.
- Empty states.
- Avoid overwhelming users with raw technical data.

## 6. API Integration
Frontend must consume the documented backend API rather than duplicating business logic.

## 7. Mock Data
Mock data is allowed during development, but:
- isolate it in a mock/data layer,
- label demo values internally,
- make replacement by API responses straightforward,
- never present mock values as real observations.

## 8. Security
Never expose private API keys in frontend code.
