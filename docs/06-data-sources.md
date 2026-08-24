# HeatShield AI — Data Sources

## 1. Sources Identified in the Project

### Open-Meteo
Purpose:
- current weather,
- historical weather where supported.

Reference:
https://open-meteo.com/

### NASA POWER
Purpose:
- historical meteorological and solar data.

Reference:
https://power.larc.nasa.gov/

### Google Earth Engine
Purpose:
- satellite and geospatial processing.

Reference:
https://earthengine.google.com/

### Landsat
Purpose:
- Earth observation / land-surface information.

Reference:
https://www.usgs.gov/landsat-missions

### Sentinel
Purpose:
- Earth observation / environmental information.

Reference:
https://sentinels.copernicus.eu/

### ECOSTRESS
Purpose:
- thermal/environmental observations.

Reference:
https://ecostress.jpl.nasa.gov/

### OpenStreetMap
Purpose:
- urban/geospatial features.

Reference:
https://www.openstreetmap.org/

### GHSL
Purpose:
- global human settlement / urban information.

Reference:
https://ghsl.jrc.ec.europa.eu/

## 2. Planned Feature Categories
The project identifies:
- Weather
- LST
- NDVI
- NDWI
- NDBI
- Land Cover
- Urban Features

## 3. Data Pipeline
```text
Provider
 ↓
Raw response
 ↓
Validation
 ↓
Normalization
 ↓
Spatial/temporal alignment
 ↓
Feature extraction
 ↓
Feature quality check
 ↓
ML/scenario pipeline
```

## 4. Data Quality Challenges
The project identifies:
- cloud cover,
- missing satellite observations,
- spatial/temporal mismatch.

Mitigation:
- multi-source fusion,
- quality filtering,
- temporal interpolation where justified,
- fallback datasets,
- uncertainty reporting.

## 5. Important Rule
Do not claim that a data source is integrated until it actually works in the application.

Do not replace missing real data with fabricated values. If synthetic/demo data is used for development, clearly label it.

## 6. API/Access Notes
The development team must verify current provider access, quotas, authentication requirements, licensing, and usage limits before production integration.
