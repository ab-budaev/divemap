import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { loadYMaps, type YMaps } from './ymaps'
import { createSpot, fetchSpots, type Spot } from '../../api/spots'
import { FALLBACK_LOCATION, GEOLOCATION_TIMEOUT_MS, GEOLOCATION_ZOOM, requestPosition } from './geolocation'
import { SEARCH_POINT_ZOOM, zoomFromBounds, type SearchResult } from './geocoder'
import { SpotPanel } from './SpotPanel'
import { CreateSpotModal, type SpotDraft } from './CreateSpotModal'
import { Sidebar } from '../menu/Sidebar'
import { SectionPanel } from '../menu/SectionPanel'
import type { SectionId } from '../menu/sections'

type PanelState = { kind: 'spot'; spot: Spot } | { kind: 'section'; section: SectionId } | null

type MapLocation = { center: [number, number]; zoom: number }

export default function MapScreen() {
  const [maps, setMaps] = useState<YMaps | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    loadYMaps().then(setMaps, (error: Error) => setLoadError(error.message))
  }, [])

  if (loadError) {
    return (
      <main className="map-message">
        <h1>divemap</h1>
        <p>{loadError}</p>
        <p>Проверьте ключ VITE_YANDEX_MAPS_API_KEY в frontend/.env и перезапустите dev-сервер.</p>
      </main>
    )
  }

  if (!maps) {
    return (
      <main className="map-message">
        <p>Загружаем карту…</p>
      </main>
    )
  }

  return <MapView maps={maps} />
}

function MapView({ maps }: { maps: YMaps }) {
  const [location, setLocation] = useState<MapLocation>(FALLBACK_LOCATION)
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null)
  const [panel, setPanel] = useState<PanelState>(null)
  const [menuCollapsed, setMenuCollapsed] = useState(false)
  const [createDraft, setCreateDraft] = useState<{ coordinates: [number, number] } | null>(null)
  const queryClient = useQueryClient()
  const { data: spots, isError, refetch } = useQuery({ queryKey: ['spots'], queryFn: fetchSpots })
  const createSpotMutation = useMutation({
    mutationFn: createSpot,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['spots'] })
      setCreateDraft(null)
    },
  })

  useEffect(() => {
    let cancelled = false
    void requestPosition(GEOLOCATION_TIMEOUT_MS).then((position) => {
      if (!cancelled && position) {
        setLocation({ center: position, zoom: GEOLOCATION_ZOOM })
        setUserPosition(position)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  const handleCreateSubmit = (draft: SpotDraft) => {
    createSpotMutation.mutate({
      name: draft.name,
      description: draft.description.trim() ? draft.description.trim() : null,
      lat: draft.coordinates[1],
      lng: draft.coordinates[0],
    })
  }

  const handleSearchSelect = (result: SearchResult) => {
    setCreateDraft(null)
    setPanel(null)
    setLocation({
      center: result.coordinates,
      zoom: result.bounds ? zoomFromBounds(result.bounds) : SEARCH_POINT_ZOOM,
    })
  }
  const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapListener, YMapControls, YMapMarker, YMapZoomControl } =
    maps

  return (
    <div className="map-screen">
      <Sidebar
        onSelect={(section) => {
          setCreateDraft(null)
          setPanel({ kind: 'section', section })
        }}
        onSearchSelect={handleSearchSelect}
        onToggle={() => setMenuCollapsed((value) => !value)}
        collapsed={menuCollapsed}
        counts={{ places: spots?.length ?? 0, gear: 0 }}
        activeSection={panel?.kind === 'section' ? panel.section : 'places'}
      />
      <div className="map-container">
        <YMap location={location}>
        <YMapDefaultSchemeLayer />
        <YMapDefaultFeaturesLayer />
        <YMapListener
          onClick={(object, event) => {
            if (!object) {
              setPanel(null)
              setCreateDraft({ coordinates: [event.coordinates[0], event.coordinates[1]] })
            }
          }}
        />
        <YMapControls position="right">
          <YMapZoomControl />
        </YMapControls>
        {(spots ?? []).map((spot) => (
          <YMapMarker
            key={spot.id}
            coordinates={[spot.lng, spot.lat]}
            onClick={() => {
              setCreateDraft(null)
              setPanel({ kind: 'spot', spot })
            }}
          >
            <div className="map-marker" />
          </YMapMarker>
        ))}
        {createDraft && (
          <YMapMarker coordinates={createDraft.coordinates}>
            <div className="map-marker map-marker--draft" />
          </YMapMarker>
        )}
        {userPosition && (
          <YMapMarker coordinates={userPosition}>
            <div className="map-marker map-marker--location" />
          </YMapMarker>
        )}
      </YMap>
      </div>
      {isError && (
        <div className="map-error" role="alert">
          <span>Не удалось загрузить места погружений.</span>
          <button type="button" onClick={() => void refetch()}>
            Повторить
          </button>
        </div>
      )}
      {panel?.kind === 'spot' && <SpotPanel spot={panel.spot} onClose={() => setPanel(null)} />}
      {panel?.kind === 'section' && <SectionPanel section={panel.section} onClose={() => setPanel(null)} />}
      {createDraft && (
        <CreateSpotModal
          coordinates={createDraft.coordinates}
          isSubmitting={createSpotMutation.isPending}
          submitError={createSpotMutation.isError ? 'Не удалось сохранить место. Попробуйте ещё раз.' : null}
          onSubmit={handleCreateSubmit}
          onClose={() => setCreateDraft(null)}
        />
      )}
    </div>
  )
}
