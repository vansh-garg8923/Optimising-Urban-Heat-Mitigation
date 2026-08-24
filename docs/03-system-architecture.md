# HeatShield AI — System Architecture

## 1. High-Level Architecture

```text
User
  ↓
Web GIS Dashboard
  ↓
Backend API
  ↓
┌──────────────────────────────────────────────┐
│ Data Acquisition                             │
│ Weather / Environmental / Geospatial Data    │
└──────────────────────┬───────────────────────┘
                       ↓
              Feature Engineering
                       ↓
              ML Prediction Model
                       ↓
                 SHAP Explainability
                       ↓
              Scenario Simulation
                       ↓
                 Optimization
                       ↓
          Recommendation + Uncertainty
                       ↓
                 Web Dashboard
```

## 2. Major Components

### Frontend
Responsible for:
- location search,
- map visualization,
- heat-risk dashboard,
- environmental indicators,
- explanation charts,
- scenario controls,
- optimization results,
- recommendations.

### Backend API
Responsible for:
- request validation,
- location handling,
- data-source orchestration,
- feature generation,
- ML inference,
- explanation generation,
- scenario simulation,
- optimization,
- response formatting.

### Data Layer
Potential sources from the project:
- Open-Meteo
- NASA POWER
- Google Earth Engine
- Landsat
- Sentinel
- ECOSTRESS
- OpenStreetMap
- GHSL

### ML Layer
- feature preprocessing,
- XGBoost or Random Forest,
- inference,
- model versioning,
- SHAP explanation.

### Scenario Engine
Simulates intervention effects using documented assumptions/models.

### Optimizer
Ranks interventions according to:
- cooling,
- cost,
- feasibility,
- population exposure.

## 3. Architectural Principles
- Separate frontend, backend, ML, and data concerns.
- Keep external APIs behind backend services.
- Keep model inference separate from HTTP route handlers.
- Use configuration/environment variables.
- Make external data failures recoverable.
- Keep mock/demo adapters replaceable by real adapters.

## 4. Data Flow
```text
Location
 → coordinates
 → data acquisition
 → feature extraction
 → feature validation
 → prediction
 → explanation
 → scenarios
 → optimization
 → recommendation
```

## 5. Failure Handling
If a data source is unavailable:
1. report the unavailable source;
2. use an approved fallback if available;
3. mark affected outputs as partial/estimated;
4. do not silently substitute fabricated values.

## 6. Deployment
The intended product is a web-based GIS decision dashboard. The exact hosting provider is an implementation choice and should be documented by the development team.
