# HeatShield AI — Product Requirements

## 1. Product Goal
Create a web-based GIS decision dashboard that turns urban heat information into explainable, actionable cooling recommendations.

## 2. Primary User Flow

1. User opens HeatShield AI.
2. User searches/selects a location.
3. System obtains latitude and longitude.
4. System gathers available environmental/weather/geospatial data.
5. System calculates or retrieves relevant features.
6. System predicts heat risk.
7. System explains major heat drivers.
8. User selects one or more cooling scenarios.
9. System estimates scenario effects.
10. Optimizer ranks interventions using cooling, cost, feasibility, and population exposure.
11. Dashboard presents WHERE, WHAT, WHY, and estimated effect.

## 3. Required MVP Features

### Location
- Search by place name.
- Accept latitude/longitude where appropriate.
- Display selected location on a map.

### Heat Analysis
- Heat-risk indicator.
- Current/recent weather information where available.
- Environmental feature summary.
- Spatial heat visualization where data permits.

### Explainability
- Show major heat drivers.
- Use SHAP when a compatible trained ML model is available.
- Clearly label model-based explanations.

### Scenario Simulation
Support the project scenarios:
- Trees
- Cool roofs
- Green roofs
- Increased albedo
- Water

### Optimization
Rank candidate interventions based on:
- cooling impact,
- cost,
- feasibility,
- population exposure.

### Recommendations
Show:
- priority location,
- recommended intervention,
- reason,
- estimated effect,
- confidence/uncertainty where available.

## 4. Important UI States
Implement:
- loading,
- success,
- empty/no-data,
- API failure,
- invalid location,
- unavailable satellite observation,
- unavailable model,
- partial-data/fallback state.

## 5. Non-Functional Requirements
- Responsive web UI.
- Modular frontend.
- Modular backend.
- Clear API contracts.
- Environment variables for secrets.
- No hardcoded secrets.
- Useful error messages.
- Reproducible local setup.
- Maintainable code.

## 6. MVP vs Future Scope

### MVP
Build a convincing end-to-end workflow with real data wherever practical and clearly labelled demo/synthetic components where training or satellite data is not yet available.

### Future
Potential future additions include broader satellite fusion, periodic retraining, richer population datasets, advanced physics-informed modeling, and larger-scale municipal deployment.

## 7. Accuracy/Trust Requirement
Never invent data, accuracy metrics, or scientific claims. If a result is simulated or based on assumptions, label it as an estimate.
