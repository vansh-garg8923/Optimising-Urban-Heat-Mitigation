import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface MapProps {
  latitude: number
  longitude: number
  locationName: string
  zone?: string
  riskCategory: string
  lst: number
  zoomLevel: number
  showHeatLayer: boolean
  showZones: boolean
  onLocationSelect?: (lat: number, lon: number) => void
  onZoomChange?: (zoom: number) => void
}

export default function MapComponent({
  latitude,
  longitude,
  locationName,
  zone = 'Priority Zone A',
  riskCategory,
  lst,
  zoomLevel,
  showHeatLayer,
  showZones,
  onLocationSelect,
  onZoomChange,
}: MapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const heatLayerGroupRef = useRef<L.LayerGroup | null>(null)
  const zoneLayerGroupRef = useRef<L.LayerGroup | null>(null)

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return

    // Clean up if already initialized
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove()
      mapInstanceRef.current = null
    }

    const map = L.map(mapContainerRef.current, {
      center: [latitude, longitude],
      zoom: zoomLevel,
      zoomControl: false,
      attributionControl: false,
    })

    // High quality GIS tiles (CartoDB Dark Matter / Voyager for sleek look)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map)

    const heatGroup = L.layerGroup().addTo(map)
    const zoneGroup = L.layerGroup().addTo(map)
    heatLayerGroupRef.current = heatGroup
    zoneLayerGroupRef.current = zoneGroup

    // Click handler for map to select location
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (onLocationSelect) {
        onLocationSelect(Number(e.latlng.lat.toFixed(4)), Number(e.latlng.lng.toFixed(4)))
      }
    })

    map.on('zoomend', () => {
      if (onZoomChange) {
        onZoomChange(map.getZoom())
      }
    })

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, []) // initialize once

  // Update center, marker, and overlays when coordinates or risk changes
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    map.setView([latitude, longitude], zoomLevel, { animate: true })

    // Create or update marker with custom HTML pulse icon
    const markerHtml = `
      <div class="custom-gis-pin ${riskCategory}">
        <div class="pin-ring"></div>
        <div class="pin-dot"></div>
      </div>
    `
    const customIcon = L.divIcon({
      className: 'gis-pin-wrapper',
      html: markerHtml,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    })

    if (markerRef.current) {
      markerRef.current.setLatLng([latitude, longitude])
      markerRef.current.setIcon(customIcon)
    } else {
      const marker = L.marker([latitude, longitude], { icon: customIcon }).addTo(map)
      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; font-size: 13px; color: #111;">
          <strong style="color: #0b5e39;">${locationName}</strong><br/>
          <span>${zone}</span><br/>
          <b style="color: #d9381e;">${lst}°C LST</b> (${riskCategory.toUpperCase()} RISK)
        </div>
      `)
      markerRef.current = marker
    }

    // Update Heat Risk Overlay Circles
    if (heatLayerGroupRef.current) {
      heatLayerGroupRef.current.clearLayers()
      if (showHeatLayer) {
        const heatColor = riskCategory === 'extreme' ? '#8b0000'
          : riskCategory === 'high' ? '#e63946'
          : riskCategory === 'medium' ? '#f4a261'
          : '#2a9d8f'

        // Core hotspot circle
        L.circle([latitude, longitude], {
          radius: 1200,
          color: heatColor,
          fillColor: heatColor,
          fillOpacity: 0.38,
          weight: 2,
          dashArray: '4, 4',
        }).addTo(heatLayerGroupRef.current).bindTooltip(`Core Heat Hotspot: ${lst}°C LST`, { permanent: false })

        // Secondary urban thermal rings
        L.circle([latitude + 0.008, longitude - 0.007], {
          radius: 850,
          color: heatColor,
          fillColor: heatColor,
          fillOpacity: 0.22,
          weight: 1,
        }).addTo(heatLayerGroupRef.current)

        L.circle([latitude - 0.009, longitude + 0.008], {
          radius: 700,
          color: heatColor,
          fillColor: heatColor,
          fillOpacity: 0.25,
          weight: 1,
        }).addTo(heatLayerGroupRef.current)
      }
    }

    // Update Priority Zones Overlay
    if (zoneLayerGroupRef.current) {
      zoneLayerGroupRef.current.clearLayers()
      if (showZones) {
        L.polygon([
          [latitude - 0.012, longitude - 0.015],
          [latitude + 0.014, longitude - 0.010],
          [latitude + 0.011, longitude + 0.016],
          [latitude - 0.013, longitude + 0.012],
        ], {
          color: '#15803d',
          fillColor: '#22c55e',
          fillOpacity: 0.12,
          weight: 2,
          dashArray: '6, 6',
        }).addTo(zoneLayerGroupRef.current).bindTooltip(`${zone} - Mitigation Priority Boundary`, { permanent: false })
      }
    }
  }, [latitude, longitude, riskCategory, lst, showHeatLayer, showZones, locationName, zone, zoomLevel])

  return (
    <div className="map-gis-container" ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
  )
}
