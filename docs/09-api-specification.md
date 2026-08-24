# HeatShield AI — API Specification

## 1. API Principles
- REST-style JSON API.
- Version endpoints where practical.
- Validate request bodies.
- Return consistent errors.
- Never expose secrets.
- Keep response structures stable for the frontend.

Base path:

```text
/api
```

## 2. Health

### GET `/api/health`

Response:
```json
{
  "status": "ok"
}
```

## 3. Location Analysis

### POST `/api/analyze`

Request:
```json
{
  "location": "Meerut, Uttar Pradesh",
  "latitude": 28.9845,
  "longitude": 77.7064
}
```

At least a usable location input should be supplied according to the implementation.

Response shape:
```json
{
  "location": {
    "name": "string",
    "latitude": 0,
    "longitude": 0
  },
  "risk": {
    "category": "low|medium|high|unknown",
    "value": null,
    "unit": null
  },
  "features": {
    "lst": null,
    "ndvi": null,
    "ndwi": null,
    "ndbi": null
  },
  "weather": {},
  "explanations": [],
  "dataQuality": {},
  "model": {}
}
```

Values must reflect actual implementation; null is preferable to fabricated data.

## 4. Scenario Simulation

### POST `/api/scenario`

Request:
```json
{
  "location": {
    "latitude": 0,
    "longitude": 0
  },
  "intervention": "trees",
  "parameters": {}
}
```

Supported intervention identifiers:
```text
trees
cool_roof
green_roof
albedo
water
```

Response:
```json
{
  "baseline": {},
  "scenario": {},
  "estimatedEffect": {},
  "assumptions": [],
  "uncertainty": {},
  "status": "estimated"
}
```

## 5. Optimization

### POST `/api/optimize`

Request:
```json
{
  "location": {
    "latitude": 0,
    "longitude": 0
  },
  "constraints": {
    "budget": null,
    "feasibility": null
  },
  "weights": {
    "cooling": 1,
    "exposure": 1,
    "feasibility": 1,
    "cost": 1
  }
}
```

Response:
```json
{
  "recommendations": [
    {
      "rank": 1,
      "intervention": "trees",
      "score": null,
      "cooling": null,
      "cost": null,
      "feasibility": null,
      "populationExposure": null,
      "reason": []
    }
  ]
}
```

## 6. Error Format

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Human-readable message",
    "details": {}
  }
}
```

Suggested codes:
- `INVALID_REQUEST`
- `INVALID_LOCATION`
- `DATA_UNAVAILABLE`
- `MODEL_UNAVAILABLE`
- `SCENARIO_FAILED`
- `OPTIMIZATION_FAILED`
- `INTERNAL_ERROR`

## 7. Data Quality
Responses should communicate:
- source,
- timestamp,
- availability,
- fallback status,
- uncertainty where applicable.

## 8. Frontend Contract
The frontend must not assume a value exists. It should handle null/unknown/partial states.

## 9. API Evolution
If a response changes, update this document and frontend/backend together.

## 10. Demo Adapters
Demo/mock implementations may satisfy the same API contracts during development. They must be isolated and explicitly identified as demo data.
