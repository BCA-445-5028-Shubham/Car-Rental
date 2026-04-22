import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import toast from 'react-hot-toast'

const DEFAULT_CENTER = [40.7128, -74.006]

const MapViewport = ({ center }) => {
  const map = useMap()

  useEffect(() => {
    if (center) {
      map.setView(center, 12, { animate: true })
    }
  }, [center, map])

  return null
}

const getLabelFromAddress = (address = {}) => {
  return (
    address.city ||
    address.town ||
    address.village ||
    address.county ||
    address.state ||
    address.country ||
    'Selected location'
  )
}

const LocationMapPicker = ({
  selectedLocation,
  setSelectedLocation,
  title = 'Find pickup location',
  subtitle = 'Search with Nominatim or use your current location on the map.',
}) => {
  const [query, setQuery] = useState(selectedLocation || '')
  const [suggestions, setSuggestions] = useState([])
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER)
  const [selectedPoint, setSelectedPoint] = useState({
    lat: DEFAULT_CENTER[0],
    lon: DEFAULT_CENTER[1],
    label: selectedLocation || 'New York',
  })
  const [isSearching, setIsSearching] = useState(false)
  const [isLocating, setIsLocating] = useState(false)

  useEffect(() => {
    setQuery(selectedLocation || '')
  }, [selectedLocation])

  const applySelection = (result) => {
    const lat = Number(result.lat)
    const lon = Number(result.lon)
    const label = result.label || result.display_name

    setSelectedLocation(label)
    setQuery(label)
    setMapCenter([lat, lon])
    setSelectedPoint({ lat, lon, label })
    setSuggestions([])
  }

  const searchPlaces = async () => {
    if (!query.trim()) {
      setSuggestions([])
      return
    }

    try {
      setIsSearching(true)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(query.trim())}`
      )
      const results = await response.json()

      setSuggestions(
        results.map((item) => ({
          lat: item.lat,
          lon: item.lon,
          display_name: item.display_name,
          label: getLabelFromAddress(item.address),
        }))
      )
    } catch (error) {
      toast.error('Unable to search locations right now')
    } finally {
      setIsSearching(false)
    }
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported in this browser')
      return
    }

    setIsLocating(true)

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`
          )
          const result = await response.json()
          applySelection({
            lat: coords.latitude,
            lon: coords.longitude,
            display_name: result.display_name,
            label: getLabelFromAddress(result.address),
          })
        } catch (error) {
          setSelectedLocation('Current Location')
          setQuery('Current Location')
          setMapCenter([coords.latitude, coords.longitude])
          setSelectedPoint({
            lat: coords.latitude,
            lon: coords.longitude,
            label: 'Current Location',
          })
          toast.error('Reverse geocoding failed, but your map location was updated')
        } finally {
          setIsLocating(false)
        }
      },
      () => {
        setIsLocating(false)
        toast.error('Unable to access current location')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div className='w-full rounded-[2rem] bg-white/85 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.12)] backdrop-blur-sm'>
      <div className='flex flex-col lg:flex-row gap-4'>
        <div className='w-full lg:max-w-sm text-left'>
          <p className='text-sm font-medium text-gray-800'>{title}</p>
          <p className='text-sm text-gray-500 mt-1'>{subtitle}</p>

          <div className='mt-4 flex gap-2'>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search city or area'
              className='h-11 w-full rounded-xl border border-borderColor px-4 outline-none'
            />
            <button
              type='button'
              onClick={searchPlaces}
              className='rounded-xl bg-primary px-4 text-white cursor-pointer'
            >
              {isSearching ? '...' : 'Find'}
            </button>
          </div>

          <button
            type='button'
            onClick={useCurrentLocation}
            className='mt-3 w-full rounded-xl border border-primary/20 bg-primary/8 px-4 py-3 text-sm font-medium text-primary cursor-pointer'
          >
            {isLocating ? 'Locating...' : 'Use current location'}
          </button>

          {suggestions.length > 0 ? (
            <div className='mt-3 max-h-48 overflow-y-auto rounded-2xl border border-borderColor bg-white'>
              {suggestions.map((item) => (
                <button
                  type='button'
                  key={`${item.lat}-${item.lon}`}
                  onClick={() => applySelection(item)}
                  className='block w-full border-b border-borderColor/70 px-4 py-3 text-left last:border-b-0 hover:bg-light cursor-pointer'
                >
                  <p className='font-medium text-gray-800'>{item.label}</p>
                  <p className='mt-1 text-xs text-gray-500'>{item.display_name}</p>
                </button>
              ))}
            </div>
          ) : null}

          <div className='mt-4 rounded-2xl bg-light p-4'>
            <p className='text-xs uppercase tracking-[0.2em] text-gray-400'>Selected</p>
            <p className='mt-2 text-lg font-semibold text-gray-900'>{selectedLocation || selectedPoint.label}</p>
            <p className='mt-1 text-sm text-gray-500'>
              Lat {selectedPoint.lat.toFixed(4)} , Lng {selectedPoint.lon.toFixed(4)}
            </p>
          </div>
        </div>

        <div className='w-full overflow-hidden rounded-[1.5rem] border border-white/70'>
          <MapContainer
            center={mapCenter}
            zoom={12}
            scrollWheelZoom
            className='h-[320px] md:h-[360px] w-full'
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
            />
            <MapViewport center={mapCenter} />
            <CircleMarker center={[selectedPoint.lat, selectedPoint.lon]} radius={12} pathOptions={{ color: '#2563EB', fillColor: '#60A5FA', fillOpacity: 0.8 }}>
              <Popup>{selectedPoint.label}</Popup>
            </CircleMarker>
          </MapContainer>
        </div>
      </div>
    </div>
  )
}

export default LocationMapPicker
