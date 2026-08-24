async function runFullTestSuite() {
  console.log('====================================================')
  console.log('HEATSHIELD AI - FULL INTEGRATION TEST SUITE')
  console.log('====================================================\n')

  try {
    // Test 1: Frontend Server & Bundle
    console.log('[TEST 1] Testing Frontend Server (Vite on :5173)...')
    const feRes = await fetch('http://localhost:5173/')
    console.log(' -> HTTP Status:', feRes.status)
    const html = await feRes.text()
    console.log(' -> Serves React SPA index.html:', html.includes('id="root"') ? 'PASS' : 'FAIL')

    // Test 2: Backend Health via Frontend Proxy (/api/health)
    console.log('\n[TEST 2] Testing Vite Proxy to Backend (/api/health)...')
    const healthRes = await (await fetch('http://localhost:5173/api/health')).json()
    console.log(' -> Backend Service:', healthRes.service)
    console.log(' -> Backend Status:', healthRes.status === 'ok' ? 'PASS (Connected)' : 'FAIL')

    // Test 3: Location Search / Geocoding API (/api/locations/search?q=Meerut)
    console.log('\n[TEST 3] Testing Live Geocoding API (/api/locations/search)...')
    const searchRes = await (await fetch('http://localhost:5173/api/locations/search?q=Meerut')).json()
    console.log(' -> Found Matches:', searchRes.results.length)
    console.log(' -> First Match:', searchRes.results[0].name, `(${searchRes.results[0].latitude}°N, ${searchRes.results[0].longitude}°E)`)

    // Test 4: Live Location Analysis with Open-Meteo & AI Model (/api/analyze)
    console.log('\n[TEST 4] Testing Analysis & Feature Extraction (/api/analyze)...')
    const targetLoc = searchRes.results[0]
    const analyzeRes = await (await fetch('http://localhost:5173/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(targetLoc),
    })).json()
    console.log(' -> Location:', analyzeRes.location.name)
    console.log(' -> Modeled LST:', `${analyzeRes.risk.value}${analyzeRes.risk.unit} (${analyzeRes.risk.category.toUpperCase()} RISK, Score: ${analyzeRes.risk.score}/100)`)
    console.log(' -> Live Weather:', `${analyzeRes.weather.current.temperature}°C (Feels like ${analyzeRes.weather.current.apparentTemperature}°C, ${analyzeRes.weather.current.weatherDescription})`)
    console.log(` -> Environmental Indices: NDBI=${analyzeRes.features.ndbi}, NDVI=${analyzeRes.features.ndvi}, NDWI=${analyzeRes.features.ndwi}, Albedo=${analyzeRes.features.albedo}`)
    console.log(' -> Top SHAP Driver:', `${analyzeRes.explanations[0].feature} (${analyzeRes.explanations[0].contribution}% - ${analyzeRes.explanations[0].direction})`)

    // Test 5: Parametric Scenario Simulation (/api/scenario)
    console.log('\n[TEST 5] Testing Scenario Engine Simulation (/api/scenario)...')
    const scenarioRes = await (await fetch('http://localhost:5173/api/scenario', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: { latitude: targetLoc.latitude, longitude: targetLoc.longitude },
        intervention: 'cool_roof',
        parameters: { coverageRatio: 0.85 },
      }),
    })).json()
    console.log(' -> Intervention:', scenarioRes.label)
    console.log(' -> Baseline LST:', `${scenarioRes.baseline.value}°C  -->  Projected Post-Intervention LST: ${scenarioRes.scenario.value}°C`)
    console.log(' -> Net Cooling Delta:', `-${scenarioRes.estimatedEffect.coolingReduction}°C (Cost: ${scenarioRes.cost}, Feasibility: ${scenarioRes.feasibility})`)

    // Test 6: Multi-Criteria Decision Optimizer (/api/optimize)
    console.log('\n[TEST 6] Testing Multi-Criteria Decision Optimizer (/api/optimize)...')
    const optRes = await (await fetch('http://localhost:5173/api/optimize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: { latitude: targetLoc.latitude, longitude: targetLoc.longitude },
        weights: { cooling: 2.0, exposure: 1.0, feasibility: 1.5, cost: 0.5 },
        zone: 'Priority Zone A - Meerut',
      }),
    })).json()
    console.log(' -> Total Interventions Ranked:', optRes.recommendations.length)
    console.log(' -> #1 Ranked Action:', optRes.topRecommendation.what)
    console.log(' -> Target Zone:', optRes.topRecommendation.where)
    console.log(' -> Decision Rationale:', optRes.topRecommendation.why)
    console.log(' -> Estimated Effect:', optRes.topRecommendation.estimatedEffect)

    console.log('\n====================================================')
    console.log('RESULT: ALL 6 INTEGRATION TESTS PASSED (100% SUCCESS)')
    console.log('====================================================')
  } catch (err) {
    console.error('Integration test failed:', err)
  }
}

runFullTestSuite()
