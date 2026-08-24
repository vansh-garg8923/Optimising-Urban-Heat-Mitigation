import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  Crosshair,
  Database,
  Download,
  Info,
  Layers3,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  Trees,
  Waves,
  Wind,
  X
} from 'lucide-react'
import './App.css'
import MapComponent from './components/MapComponent'
import {
  checkBackendHealth,
  searchLocationsApi,
  analyzeLocationApi,
  simulateScenarioApi,
  optimizeInterventionsApi,
  type AnalysisResult,
  type InterventionId,
  type LocationInfo,
  type OptimizationResult,
  type OptimizerWeights,
  type ScenarioResult,
} from './data/api'

const DEFAULT_LOCATION: LocationInfo = {
  name: 'Meerut, Uttar Pradesh, India',
  latitude: 28.9845,
  longitude: 77.7064,
  admin1: 'Uttar Pradesh',
  country: 'India',
  population: 1223184,
  zone: 'Priority Zone A - Central Commercial',
}

const PRESET_QUICK_BUTTONS = [
  { name: 'Meerut', lat: 28.9845, lon: 77.7064, full: 'Meerut, Uttar Pradesh, India' },
  { name: 'New Delhi', lat: 28.6139, lon: 77.2090, full: 'New Delhi, Delhi, India' },
  { name: 'Noida', lat: 28.5355, lon: 77.3910, full: 'Noida, Uttar Pradesh, India' },
  { name: 'Lucknow', lat: 26.8467, lon: 80.9462, full: 'Lucknow, Uttar Pradesh, India' },
  { name: 'Jaipur', lat: 26.9124, lon: 75.7873, full: 'Jaipur, Rajasthan, India' },
]

export default function App() {
  // State
  const [activeLocation, setActiveLocation] = useState<LocationInfo>(DEFAULT_LOCATION)
  const [query, setQuery] = useState(DEFAULT_LOCATION.name)
  const [suggestions, setSuggestions] = useState<LocationInfo[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSearching, setIsSearching] = useState(false)

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const [selectedIntervention, setSelectedIntervention] = useState<InterventionId>('trees')
  const [coverageRatio, setCoverageRatio] = useState<number>(0.6)
  const [scenario, setScenario] = useState<ScenarioResult | null>(null)
  const [isSimulating, setIsSimulating] = useState(false)

  const [optimization, setOptimization] = useState<OptimizationResult | null>(null)
  const [optimizerWeights, setOptimizerWeights] = useState<OptimizerWeights>({
    cooling: 1.0,
    exposure: 1.0,
    feasibility: 1.0,
    cost: 1.0,
  })
  const [isWeightsModalOpen, setIsWeightsModalOpen] = useState(false)
  const [isOptimizing, setIsOptimizing] = useState(false)

  // Map & GIS state
  const [mapZoom, setMapZoom] = useState(13)
  const [showHeatLayer, setShowHeatLayer] = useState(true)
  const [showZones, setShowZones] = useState(true)
  const [isLayersMenuOpen, setIsLayersMenuOpen] = useState(false)

  // System status
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const searchDebounceRef = useRef<number | null>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)

  // 1. Initial Load & Backend Health Check
  useEffect(() => {
    checkBackendHealth().then((ok) => {
      setBackendConnected(ok)
    })

    // Run initial data pipeline
    handleRunFullAnalysis(DEFAULT_LOCATION)
  }, [])

  // Auto-close search suggestions on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  // 2. Full Dynamic Analysis Pipeline
  const handleRunFullAnalysis = useCallback(async (loc: LocationInfo) => {
    setIsAnalyzing(true)
    setStatusMessage('Acquiring live atmospheric and GIS data...')
    try {
      // Step A: Detect & Explain via /api/analyze
      const analysisRes = await analyzeLocationApi(loc)
      setAnalysis(analysisRes)
      setActiveLocation(analysisRes.location)
      setQuery(analysisRes.location.name)
      setBackendConnected(true)

      // Step B: Simulate Scenario via /api/scenario
      setIsSimulating(true)
      const scenarioRes = await simulateScenarioApi(
        { latitude: analysisRes.location.latitude, longitude: analysisRes.location.longitude },
        selectedIntervention,
        coverageRatio,
        analysisRes.risk.value
      )
      setScenario(scenarioRes)
      setIsSimulating(false)

      // Step C: Optimize Interventions via /api/optimize
      setIsOptimizing(true)
      const optRes = await optimizeInterventionsApi(
        { latitude: analysisRes.location.latitude, longitude: analysisRes.location.longitude },
        optimizerWeights,
        analysisRes.location.zone
      )
      setOptimization(optRes)
      setIsOptimizing(false)

      setStatusMessage(null)
    } catch (error) {
      console.error('Analysis pipeline failed:', error)
      setStatusMessage('Service communication error. Check backend connection.')
    } finally {
      setIsAnalyzing(false)
      setIsSimulating(false)
      setIsOptimizing(false)
    }
  }, [selectedIntervention, coverageRatio, optimizerWeights])

  // 3. Live Geocoding Search Autocomplete
  const handleQueryChange = (val: string) => {
    setQuery(val)
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)

    if (val.trim().length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    setIsSearching(true)
    searchDebounceRef.current = window.setTimeout(async () => {
      const results = await searchLocationsApi(val)
      setSuggestions(results)
      setShowSuggestions(results.length > 0)
      setIsSearching(false)
    }, 300)
  }

  const handleSelectSuggestion = (item: LocationInfo) => {
    setShowSuggestions(false)
    setQuery(item.name)
    setActiveLocation(item)
    handleRunFullAnalysis(item)
  }

  // 4. Geolocation "Use Current Location"
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.')
      return
    }
    setIsSearching(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4))
        const lon = Number(pos.coords.longitude.toFixed(4))
        const loc: LocationInfo = {
          name: `Current GPS Location (${lat}°, ${lon}°)`,
          latitude: lat,
          longitude: lon,
          zone: 'Local User Zone',
        }
        setActiveLocation(loc)
        setQuery(loc.name)
        handleRunFullAnalysis(loc)
        setIsSearching(false)
      },
      (err) => {
        console.warn('Geolocation error:', err)
        alert('Could not retrieve current GPS coordinates. Please search for your city.')
        setIsSearching(false)
      }
    )
  }

  // 5. Interactive Map Point Selection
  const handleMapLocationSelect = (lat: number, lon: number) => {
    const loc: LocationInfo = {
      name: `Point (${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E)`,
      latitude: lat,
      longitude: lon,
      zone: `Zone ${lat > 28 ? 'Alpha' : 'Beta'} · Micro-District`,
    }
    setActiveLocation(loc)
    setQuery(loc.name)
    handleRunFullAnalysis(loc)
  }

  // 6. Dynamic Scenario Simulation Updates
  const handleInterventionChange = async (newId: InterventionId) => {
    setSelectedIntervention(newId)
    if (!activeLocation) return
    setIsSimulating(true)
    try {
      const res = await simulateScenarioApi(
        { latitude: activeLocation.latitude, longitude: activeLocation.longitude },
        newId,
        coverageRatio,
        analysis?.risk.value
      )
      setScenario(res)
    } catch (e) {
      console.error(e)
    } finally {
      setIsSimulating(false)
    }
  }

  const handleCoverageChange = async (newCoverage: number) => {
    setCoverageRatio(newCoverage)
    if (!activeLocation) return
    setIsSimulating(true)
    try {
      const res = await simulateScenarioApi(
        { latitude: activeLocation.latitude, longitude: activeLocation.longitude },
        selectedIntervention,
        newCoverage,
        analysis?.risk.value
      )
      setScenario(res)
    } catch (e) {
      console.error(e)
    } finally {
      setIsSimulating(false)
    }
  }

  // 7. Dynamic Optimizer Weights Update
  const handleApplyOptimizerWeights = async (weights: OptimizerWeights) => {
    setOptimizerWeights(weights)
    if (!activeLocation) return
    setIsOptimizing(true)
    try {
      const res = await optimizeInterventionsApi(
        { latitude: activeLocation.latitude, longitude: activeLocation.longitude },
        weights,
        activeLocation.zone
      )
      setOptimization(res)
      setIsWeightsModalOpen(false)
    } catch (e) {
      console.error(e)
    } finally {
      setIsOptimizing(false)
    }
  }

  // 8. Printable / Downloadable Analysis Summary Report
  const handleDownloadReport = () => {
    if (!analysis || !optimization) return
    const reportText = `=====================================================
HEATSHIELD AI — URBAN HEAT MITIGATION DECISION REPORT
Generated: ${new Date().toLocaleString()}
=====================================================

1. LOCATION SUMMARY
--------------------
Location: ${activeLocation.name}
Coordinates: ${activeLocation.latitude.toFixed(4)}°N, ${activeLocation.longitude.toFixed(4)}°E
Zone: ${activeLocation.zone || 'Primary Heat Zone'}
Population: ${activeLocation.population ? activeLocation.population.toLocaleString() : 'N/A'}

2. THERMAL RISK & LIVE WEATHER
-------------------------------
Modeled LST: ${analysis.risk.value}°C (${analysis.risk.category.toUpperCase()} RISK)
Risk Score: ${analysis.risk.score}/100
Confidence: ${analysis.risk.confidence}
Live Ambient Temp: ${analysis.weather.current?.temperature ?? 'N/A'}°C
Apparent Temp: ${analysis.weather.current?.apparentTemperature ?? 'N/A'}°C
Relative Humidity: ${analysis.weather.current?.relativeHumidity ?? 'N/A'}%
Wind Speed: ${analysis.weather.current?.windSpeed ?? 'N/A'} km/h
Solar Radiation: ${analysis.features.solarRadiation} W/m²

3. ENVIRONMENTAL GIS SIGNALS
-----------------------------
NDBI (Built-up Density): ${analysis.features.ndbi}
NDVI (Vegetation Index): ${analysis.features.ndvi}
NDWI (Water Body Index): ${analysis.features.ndwi}
Surface Albedo: ${analysis.features.albedo}
UHI Intensity: +${analysis.features.urbanHeatIslandIntensity}°C

4. RANKED HEAT DRIVERS (SHAP ATTRIBUTION)
------------------------------------------
${analysis.explanations.map((d, i) => `${i + 1}. ${d.feature}: ${d.contribution}% contribution (${d.direction})`).join('\n')}

5. MULTI-CRITERIA MITIGATION RECOMMENDATION
---------------------------------------------
RECOMMENDED ACTION: ${optimization.topRecommendation.what}
PRIORITY ZONE: ${optimization.topRecommendation.where}
ESTIMATED EFFECT: ${optimization.topRecommendation.estimatedEffect}
RATIONALE: ${optimization.topRecommendation.why}

=====================================================
Status: ${analysis.dataQuality.status} · Source: ${analysis.dataQuality.source}
HeatShield AI Smart City Decision Support
=====================================================`

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `HeatShield_Report_${activeLocation.name.split(',')[0].replace(/\s+/g, '_')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  // Intervention lookup
  const interventionLabels: Record<InterventionId, { label: string; short: string }> = {
    trees: { label: 'Urban Trees & Canopy', short: 'Trees' },
    cool_roof: { label: 'High-Albedo Cool Roofs', short: 'Cool roofs' },
    green_roof: { label: 'Extensive Green Roofs', short: 'Green roofs' },
    albedo: { label: 'Reflective Pavements', short: 'Albedo' },
    water: { label: 'Water Retention & Misting', short: 'Water' },
  }

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={20} /></div>
          <div>
            <strong>HeatShield AI</strong>
            <span>URBAN COOLING DECISION INTELLIGENCE</span>
          </div>
        </div>

        <nav className="main-nav" aria-label="Primary navigation">
          <a className="active" href="#dashboard">Dashboard</a>
          <a href="#environmental">Environmental</a>
          <a href="#explain">Drivers</a>
          <a href="#scenarios">Simulations</a>
          <a href="#optimize">Optimization</a>
        </nav>

        <div className="top-actions">
          <span className={`api-status ${backendConnected ? 'connected' : 'disconnected'}`}>
            <i /> {backendConnected ? 'API Live (Open-Meteo)' : 'Connecting...'}
          </span>
          <button
            className="icon-button"
            onClick={handleDownloadReport}
            title="Download Decision Report"
            aria-label="Download report"
          >
            <Download size={17} />
          </button>
          <div className="avatar" title="Urban Planner Mode">UP</div>
        </div>
      </header>

      <main id="dashboard">
        {/* Intro Hero */}
        <section className="page-intro">
          <div>
            <p className="eyebrow">SMART CITY HEAT MITIGATION <span>•</span> LIVE GIS PLATFORM</p>
            <h1>See heat clearly.<br /><em>Act precisely.</em></h1>
            <p className="intro-copy">
              AI-driven urban heat risk detection, physics-guided scenario simulation, and multi-criteria cooling optimization.
            </p>
          </div>
          <div className="workflow">
            <span className="done">01 <b>Detect</b></span>
            <i />
            <span className="done">02 <b>Explain</b></span>
            <i />
            <span className="current">03 <b>Simulate</b></span>
            <i />
            <span className="done">04 <b>Optimize</b></span>
          </div>
        </section>

        {/* Quick Location Pills */}
        <div className="quick-presets-row">
          <span className="presets-label"><MapPin size={13} /> Quick Presets:</span>
          {PRESET_QUICK_BUTTONS.map((p) => (
            <button
              key={p.name}
              className={`preset-pill ${activeLocation.name.toLowerCase().includes(p.name.toLowerCase()) ? 'active' : ''}`}
              onClick={() => {
                const loc: LocationInfo = {
                  name: p.full,
                  latitude: p.lat,
                  longitude: p.lon,
                  zone: `Priority Zone · ${p.name}`,
                }
                setActiveLocation(loc)
                setQuery(loc.name)
                handleRunFullAnalysis(loc)
              }}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Search & Location Row */}
        <section className="search-row" aria-label="Location analysis" ref={searchContainerRef}>
          <div className="search-input">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true) }}
              placeholder="Search city, district, or coordinates (e.g. Meerut, Jaipur, 28.61, 77.20)..."
              aria-label="Search place name or coordinates"
            />
            {isSearching && <RefreshCw size={15} className="spin-icon" />}
            <button
              onClick={handleUseCurrentLocation}
              title="Use GPS current location"
              aria-label="Use current location"
            >
              <LocateFixed size={17} />
            </button>

            {/* Autocomplete Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="search-suggestions-dropdown">
                {suggestions.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="suggestion-item"
                    onClick={() => handleSelectSuggestion(item)}
                  >
                    <MapPin size={14} className="suggestion-icon" />
                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.latitude.toFixed(4)}°N, {item.longitude.toFixed(4)}°E {item.population ? `· Pop: ${item.population.toLocaleString()}` : ''}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            className="analyze-button"
            onClick={() => handleRunFullAnalysis(activeLocation)}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <>Analyzing... <RefreshCw size={15} className="spin-icon" /></>
            ) : (
              <>Analyze location <ArrowUpRight size={17} /></>
            )}
          </button>
          <span className="search-hint">Click map point or type coordinates</span>
        </section>

        {statusMessage && (
          <div className="status-toast">
            <Info size={14} /> {statusMessage}
          </div>
        )}

        {/* Overview Grid: Map & Live Risk/Weather Cards */}
        <section className="overview-grid">
          {/* Interactive Leaflet GIS Map */}
          <div className="map-panel panel">
            <div className="panel-head">
              <div>
                <span className="section-kicker"><MapPin size={14} /> SELECTED GIS TARGET</span>
                <h2>{activeLocation.name}</h2>
                <p>{activeLocation.latitude.toFixed(4)}° N, {activeLocation.longitude.toFixed(4)}° E · {activeLocation.zone || 'Analyzed Sector'}</p>
              </div>

              {/* Layer Controls Dropdown */}
              <div className="layers-control-wrap">
                <button
                  className="small-control"
                  onClick={() => setIsLayersMenuOpen(!isLayersMenuOpen)}
                >
                  <Layers3 size={15} /> Layers <ChevronDown size={14} />
                </button>
                {isLayersMenuOpen && (
                  <div className="layers-dropdown">
                    <label>
                      <input
                        type="checkbox"
                        checked={showHeatLayer}
                        onChange={(e) => setShowHeatLayer(e.target.checked)}
                      />
                      <span>Heat Risk Zones</span>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={showZones}
                        onChange={(e) => setShowZones(e.target.checked)}
                      />
                      <span>Priority Mitigation Boundary</span>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Map Canvas with Leaflet */}
            <div className="map-canvas-wrapper">
              <MapComponent
                latitude={activeLocation.latitude}
                longitude={activeLocation.longitude}
                locationName={activeLocation.name}
                zone={activeLocation.zone}
                riskCategory={analysis?.risk.category ?? 'high'}
                lst={analysis?.risk.value ?? 38.6}
                zoomLevel={mapZoom}
                showHeatLayer={showHeatLayer}
                showZones={showZones}
                onLocationSelect={handleMapLocationSelect}
                onZoomChange={(z) => setMapZoom(z)}
              />

              {/* Map Controls */}
              <div className="map-controls">
                <button onClick={() => setMapZoom((z) => Math.min(18, z + 1))} aria-label="Zoom in"><Plus size={17} /></button>
                <button onClick={() => setMapZoom((z) => Math.max(8, z - 1))} aria-label="Zoom out"><Minus size={17} /></button>
                <button onClick={() => setMapZoom(13)} aria-label="Center map"><Crosshair size={16} /></button>
              </div>
              <div className="zoom-level">{mapZoom}Z</div>

              {/* Map Legend */}
              <div className="map-legend">
                <span><i className="legend-hot" /> Heat Hotspot ({analysis?.risk.value ?? '--'}°C)</span>
                <span><i className="legend-priority" /> Priority Boundary</span>
              </div>
            </div>

            <div className="map-footer">
              <span><Database size={14} /> OpenStreetMap + Open-Meteo GIS Engine</span>
              <span>Click map to inspect any coordinate</span>
            </div>
          </div>

          {/* Risk & Live Weather Column */}
          <div className="risk-column">
            {/* Heat Risk Card */}
            <div className="risk-card panel">
              <div className="panel-head">
                <span className="section-kicker"><Activity size={14} /> MODELED HEAT RISK</span>
                <span className="quality-badge">
                  <i /> {analysis?.dataQuality.status ?? 'Live fusion'}
                </span>
              </div>

              <div className="risk-value">
                <strong>{analysis?.risk.value ?? '--'}</strong>
                <span>{analysis?.risk.unit ?? '°C modeled LST'}</span>
              </div>

              <div className="risk-meter">
                <span
                  style={{
                    width: `${analysis?.risk.score ?? 75}%`,
                    background:
                      analysis?.risk.category === 'extreme' ? 'linear-gradient(90deg, #f49758, #ed796d, #c92a2a)'
                      : analysis?.risk.category === 'high' ? 'linear-gradient(90deg, #b9d557, #f49758, #ed796d)'
                      : 'linear-gradient(90deg, #66c9ac, #b9d557)',
                  }}
                />
              </div>

              <div className="risk-meta">
                <strong className={`risk-cat-tag ${analysis?.risk.category ?? 'high'}`}>
                  {analysis?.risk.category ? `${analysis.risk.category.toUpperCase()} RISK` : 'HIGH RISK'} ({analysis?.risk.score ?? 75}/100)
                </strong>
                <span>{analysis?.risk.confidence ?? 'Live verified'}</span>
              </div>

              <div className="card-note">
                <AlertTriangle size={14} />
                <span>Coupled Energy Balance modeled LST with live atmospheric thermal factors.</span>
              </div>
            </div>

            {/* Live Weather Card */}
            <div className="weather-card panel">
              <div className="weather-icon">
                {analysis?.weather.current?.cloudCover && analysis.weather.current.cloudCover > 60 ? (
                  <Wind size={20} />
                ) : (
                  <Sun size={20} />
                )}
              </div>
              <div>
                <span className="section-kicker">
                  {analysis?.weather.current?.weatherDescription?.toUpperCase() ?? 'LIVE WEATHER'}
                </span>
                <strong>
                  {analysis?.weather.current?.temperature ?? '--'}°C
                </strong>
                <span>
                  Feels like {analysis?.weather.current?.apparentTemperature ?? '--'}°C · Humidity {analysis?.weather.current?.relativeHumidity ?? '--'}% · Wind {analysis?.weather.current?.windSpeed ?? '--'} km/h
                </span>
              </div>
              <div className="weather-source">
                Open-Meteo<br />
                <small>live feed</small>
              </div>
            </div>
          </div>
        </section>

        {/* Section 01: Environmental Signals */}
        <section className="section-block" id="environmental">
          <div className="section-title">
            <div>
              <span className="section-kicker">01 / ENVIRONMENTAL SIGNALS</span>
              <h2>Multi-spectral indicators & thermal loads</h2>
            </div>
            <span className="timestamp">
              {analysis?.dataQuality.timestamp ? new Date(analysis.dataQuality.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' IST' : 'Live'}
            </span>
          </div>

          <div className="indicator-grid">
            <div className="indicator panel">
              <div className="indicator-icon hot"><BarChart3 size={17} /></div>
              <div>
                <span>LST (Surface Temp)</span>
                <strong>{analysis?.features.lst ?? '--'}</strong>
                <small>°C</small>
              </div>
              <ArrowUpRight className="indicator-arrow" size={16} />
            </div>

            <div className="indicator panel">
              <div className="indicator-icon built"><BarChart3 size={17} /></div>
              <div>
                <span>NDBI (Built-up Density)</span>
                <strong>{analysis?.features.ndbi ?? '--'}</strong>
                <small>index</small>
              </div>
              <ArrowUpRight className="indicator-arrow" size={16} />
            </div>

            <div className="indicator panel">
              <div className="indicator-icon cool"><Trees size={17} /></div>
              <div>
                <span>NDVI (Vegetation Index)</span>
                <strong>{analysis?.features.ndvi ?? '--'}</strong>
                <small>index</small>
              </div>
              <ArrowDownRight className="indicator-arrow cool-arrow" size={16} />
            </div>

            <div className="indicator panel">
              <div className="indicator-icon water"><Waves size={17} /></div>
              <div>
                <span>NDWI (Water Presence)</span>
                <strong>{analysis?.features.ndwi ?? '--'}</strong>
                <small>index</small>
              </div>
              <ArrowDownRight className="indicator-arrow water-arrow" size={16} />
            </div>
          </div>
        </section>

        {/* Section 02 & 03: Explain (SHAP) & Simulate (Scenarios) */}
        <section className="analysis-grid" id="explain">
          {/* SHAP Feature Drivers */}
          <div className="drivers-panel panel">
            <div className="section-title">
              <div>
                <span className="section-kicker"><Sparkles size={14} /> 02 / EXPLAIN (SHAP)</span>
                <h2>Why is it hot here?</h2>
              </div>
              <span className="model-label">Physics-Guided Attribution <Info size={14} /></span>
            </div>
            <p className="muted-copy">Ranked contributors to the localized surface thermal risk score.</p>

            <div className="driver-list">
              {(analysis?.explanations ?? []).map((driver, index) => (
                <div className="driver" key={driver.feature}>
                  <span className="driver-rank">0{index + 1}</span>
                  <div className="driver-main">
                    <div>
                      <strong>{driver.feature}</strong>
                      <span>{driver.detail}</span>
                    </div>
                    <div className="driver-bar">
                      <i className={driver.tone} style={{ width: `${driver.contribution}%` }} />
                    </div>
                  </div>
                  <div className="driver-effect">
                    <strong>{driver.contribution}%</strong>
                    <span className={driver.direction === 'may reduce risk' ? 'down' : ''}>
                      {driver.direction === 'may reduce risk' ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />} {driver.direction}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scenario Simulation Panel */}
          <div className="scenario-panel panel" id="scenarios">
            <div className="section-title">
              <div>
                <span className="section-kicker"><SlidersHorizontal size={14} /> 03 / SIMULATE</span>
                <h2>Test a cooling intervention</h2>
              </div>
            </div>
            <p className="muted-copy">Select an intervention and adjust coverage to project thermal impact.</p>

            {/* Intervention Selection Buttons */}
            <div className="scenario-options">
              {(Object.keys(interventionLabels) as InterventionId[]).map((id) => (
                <button
                  key={id}
                  className={`scenario-option ${selectedIntervention === id ? 'selected' : ''}`}
                  onClick={() => handleInterventionChange(id)}
                  disabled={isSimulating}
                >
                  <span className="scenario-check">
                    {selectedIntervention === id && <Check size={13} />}
                  </span>
                  <span>{interventionLabels[id].short}</span>
                </button>
              ))}
            </div>

            {/* Coverage Ratio Slider */}
            <div className="coverage-slider-container">
              <div className="slider-header">
                <span>Intervention Coverage:</span>
                <strong>{Math.round(coverageRatio * 100)}% of target area</strong>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={coverageRatio}
                onChange={(e) => handleCoverageChange(parseFloat(e.target.value))}
                className="range-slider"
              />
            </div>

            {/* Simulation Result Output */}
            <div className="scenario-result">
              <span>PROJECTED COOLING REDUCTION</span>
              <strong>
                {isSimulating ? 'Calculating...' : `−${scenario?.estimatedEffect.coolingReduction ?? 2.8}°C`}
              </strong>
              <p>{scenario?.description ?? 'Planting native canopy shade trees along key roads and corridors.'}</p>
            </div>

            <div className="scenario-details">
              <div>
                <span>Est. Post-LST</span>
                <strong>{scenario?.scenario.value ?? '--'}°C</strong>
              </div>
              <div>
                <span>Cost Tier</span>
                <strong>{scenario?.cost ?? 'Medium'}</strong>
              </div>
              <div>
                <span>Feasibility</span>
                <strong>{scenario?.feasibility ?? 'High'}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong className="estimate"><i /> Dynamic Model</strong>
              </div>
            </div>

            <p className="assumption">
              <Info size={13} /> {scenario?.assumptions[0] ?? 'Physics-based energy balance projection.'}
            </p>
          </div>
        </section>

        {/* Section 04: Multi-Criteria Optimizer */}
        <section className="section-block optimization-section" id="optimize">
          <div className="section-title">
            <div>
              <span className="section-kicker"><Target size={14} /> 04 / OPTIMIZE</span>
              <h2>Multi-criteria intervention ranking</h2>
            </div>
            <button
              className="filter-button"
              onClick={() => setIsWeightsModalOpen(true)}
            >
              <SlidersHorizontal size={15} /> Adjust Decision Weights
            </button>
          </div>
          <p className="muted-copy">
            Ranked by Cooling Yield, Population Exposure, Municipal Feasibility, and Budget Efficiency.
          </p>

          {/* Rankings Table */}
          <div className="table-wrap panel">
            <div className="table-head">
              <span>RANK / INTERVENTION</span>
              <span>PRIORITY SCORE</span>
              <span>COOLING</span>
              <span>EXPOSURE</span>
              <span>FEASIBILITY</span>
              <span>COST</span>
            </div>

            {(optimization?.recommendations ?? []).map((item) => (
              <div
                className={`table-row ${item.rank === 1 ? 'recommended-row' : ''}`}
                key={item.intervention}
              >
                <div className="rank-intervention">
                  <span className="rank-number">{item.rank}</span>
                  <div>
                    <strong>{item.label}</strong>
                    <small>{item.reason}</small>
                  </div>
                  {item.rank === 1 && <b className="recommended-tag">Recommended</b>}
                </div>
                <strong className="score">{item.score}</strong>
                <strong>{item.cooling}</strong>
                <span>{item.populationExposure}</span>
                <span>{item.feasibility}</span>
                <span>{item.cost}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Dynamic Recommendation Banner */}
        {optimization && (
          <section className="recommendation">
            <div className="recommendation-label">
              <span className="section-kicker"><Check size={14} /> TOP RECOMMENDATION</span>
              <span>Decision-support synthesis</span>
            </div>

            <div className="recommendation-main">
              <div>
                <h2>
                  Prioritize <em>{optimization.topRecommendation.what}</em> in {activeLocation.zone || activeLocation.name.split(',')[0]}.
                </h2>
                <p>{optimization.topRecommendation.why}</p>
              </div>

              <div className="effect-callout">
                <span>ESTIMATED EFFECT</span>
                <strong>−{optimization.topRecommendation.coolingDelta.toFixed(1)}°C</strong>
                <small>modeled LST delta</small>
              </div>

              <button
                className="arrow-button"
                onClick={handleDownloadReport}
                title="Export detailed report"
                aria-label="Open recommendation details"
              >
                <ArrowUpRight size={20} />
              </button>
            </div>

            <div className="recommendation-foot">
              <span><MapPin size={14} /> WHERE <b>{optimization.topRecommendation.where}</b></span>
              <span><Trees size={14} /> WHAT <b>{optimization.topRecommendation.what}</b></span>
              <span><Sparkles size={14} /> WHY <b>{optimization.topRecommendation.why.split('.')[0]}</b></span>
              <span className="demo-warning"><AlertTriangle size={14} /> Coupled Decision Optimal Estimate</span>
            </div>
          </section>
        )}
      </main>

      {/* Optimizer Weights Modal Drawer */}
      {isWeightsModalOpen && (
        <div className="modal-overlay" onClick={() => setIsWeightsModalOpen(false)}>
          <div className="modal-content panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="section-kicker"><SlidersHorizontal size={14} /> DECISION CRITERIA WEIGHTS</span>
                <h2>Customize Priority Weights</h2>
              </div>
              <button className="modal-close" onClick={() => setIsWeightsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <p className="muted-copy">
              Adjust how much emphasis the optimizer places on cooling performance versus budget, feasibility, and population exposure.
            </p>

            <div className="weights-sliders-list">
              <div className="weight-row">
                <div className="weight-label-row">
                  <span>Cooling Impact Weight:</span>
                  <strong>{optimizerWeights.cooling.toFixed(1)}x</strong>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={optimizerWeights.cooling}
                  onChange={(e) => setOptimizerWeights({ ...optimizerWeights, cooling: parseFloat(e.target.value) })}
                  className="range-slider"
                />
              </div>

              <div className="weight-row">
                <div className="weight-label-row">
                  <span>Population Exposure Weight:</span>
                  <strong>{optimizerWeights.exposure.toFixed(1)}x</strong>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={optimizerWeights.exposure}
                  onChange={(e) => setOptimizerWeights({ ...optimizerWeights, exposure: parseFloat(e.target.value) })}
                  className="range-slider"
                />
              </div>

              <div className="weight-row">
                <div className="weight-label-row">
                  <span>Municipal Feasibility Weight:</span>
                  <strong>{optimizerWeights.feasibility.toFixed(1)}x</strong>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={optimizerWeights.feasibility}
                  onChange={(e) => setOptimizerWeights({ ...optimizerWeights, feasibility: parseFloat(e.target.value) })}
                  className="range-slider"
                />
              </div>

              <div className="weight-row">
                <div className="weight-label-row">
                  <span>Cost Constraint Penalty:</span>
                  <strong>{optimizerWeights.cost.toFixed(1)}x</strong>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={optimizerWeights.cost}
                  onChange={(e) => setOptimizerWeights({ ...optimizerWeights, cost: parseFloat(e.target.value) })}
                  className="range-slider"
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="secondary-btn"
                onClick={() => setOptimizerWeights({ cooling: 1, exposure: 1, feasibility: 1, cost: 1 })}
              >
                Reset Defaults
              </button>
              <button
                className="analyze-button"
                onClick={() => handleApplyOptimizerWeights(optimizerWeights)}
                disabled={isOptimizing}
              >
                {isOptimizing ? 'Recalculating...' : 'Apply & Re-Optimize'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer>
        <span>HEATSHIELD AI <b>•</b> SMART INDIA HACKATHON 2026 DECISION GIS</span>
        <span>{analysis?.dataQuality.source ?? 'Open-Meteo & Coupled Energy Balance Engine'}</span>
      </footer>
    </div>
  )
}
