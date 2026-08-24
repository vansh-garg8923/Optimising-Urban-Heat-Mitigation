# HeatShield AI — Backend Specification

## 1. Backend Goal
Provide reliable APIs that orchestrate location, environmental data, feature engineering, ML inference, scenario simulation, and optimization.

## 2. Suggested Service Architecture

```text
API Routes
   ↓
Controllers
   ↓
Services
 ├── LocationService
 ├── WeatherService
 ├── GeospatialService
 ├── FeatureService
 ├── PredictionService
 ├── ExplanationService
 ├── ScenarioService
 └── OptimizationService
   ↓
External Data / ML / Utilities
```

## 3. Responsibilities

### LocationService
- resolve location to coordinates,
- validate coordinates,
- normalize location input.

### WeatherService
- retrieve weather data from configured sources,
- normalize provider-specific responses,
- handle provider errors.

### GeospatialService
- obtain/process available satellite/geospatial information,
- manage spatial data,
- expose a normalized internal format.

### FeatureService
Create/validate features such as:
- LST
- NDVI
- NDWI
- NDBI
- weather
- land cover
- urban features

### PredictionService
- load trained model,
- validate features,
- run inference,
- return prediction and model metadata.

### ExplanationService
- generate SHAP explanations when supported,
- return ranked contributing features,
- include model/version information.

### ScenarioService
- calculate scenario estimates,
- apply documented assumptions,
- compare baseline vs intervention.

### OptimizationService
Rank interventions using:
- cooling,
- cost,
- feasibility,
- population exposure.

## 4. Backend Rules
- Validate all external/user input.
- Use structured errors.
- Set request timeouts for external services.
- Do not expose provider secrets.
- Log useful operational errors without leaking secrets.
- Keep provider integrations modular.
- Do not place large ML/data-processing logic inside route files.

## 5. Configuration
Use environment variables for:
- API keys,
- provider configuration,
- model paths,
- database configuration if introduced,
- frontend/backend URLs.

Provide `.env.example`.

## 6. Data Quality
Every normalized data response should retain, where possible:
- source,
- timestamp,
- spatial resolution,
- quality/availability status.

## 7. Model Availability
If the trained model is unavailable:
- return a clear model-unavailable state,
- optionally use an explicitly configured demo adapter,
- never pretend that demo predictions are trained-model predictions.

## 8. Testing
Include:
- service unit tests,
- API validation tests,
- scenario calculation tests,
- optimizer tests,
- integration tests for critical flows.
