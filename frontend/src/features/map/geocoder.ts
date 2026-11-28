const apiKey: string | undefined = import.meta.env.VITE_YANDEX_MAPS_API_KEY

const GEOCODER_URL = 'https://geocode-maps.yandex.ru/1.x/'
const RESULTS_LIMIT = 5

export const SEARCH_POINT_ZOOM = 13

export type SearchResult = {
  title: string
  coordinates: [number, number]
  bounds?: [[number, number], [number, number]]
}

type GeocoderGeoObject = {
  name?: string
  metaDataProperty?: { GeocoderMetaData?: { text?: string } }
  Point?: { pos?: string }
  boundedBy?: { Envelope?: { lowerCorner?: string; upperCorner?: string } }
}

function parsePosition(pos: string): [number, number] {
  const [lng, lat] = pos.split(' ').map(Number)
  return [lng, lat]
}

function mapGeoObject(object: GeocoderGeoObject): SearchResult | null {
  const pos = object.Point?.pos
  const title = object.metaDataProperty?.GeocoderMetaData?.text ?? object.name
  if (!pos || !title) {
    return null
  }
  const result: SearchResult = { title, coordinates: parsePosition(pos) }
  const lowerCorner = object.boundedBy?.Envelope?.lowerCorner
  const upperCorner = object.boundedBy?.Envelope?.upperCorner
  if (lowerCorner && upperCorner) {
    result.bounds = [parsePosition(lowerCorner), parsePosition(upperCorner)]
  }
  return result
}

export async function geocode(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    apikey: apiKey ?? '',
    geocode: query,
    format: 'json',
    lang: 'ru_RU',
    results: String(RESULTS_LIMIT),
  })
  const response = await fetch(`${GEOCODER_URL}?${params.toString()}`)
  if (!response.ok) {
    throw new Error(`Геокодер недоступен: ${response.status} ${response.statusText}`)
  }
  const data = (await response.json()) as {
    response?: { GeoObjectCollection?: { featureMember?: { GeoObject: GeocoderGeoObject }[] } }
  }
  const members = data.response?.GeoObjectCollection?.featureMember ?? []
  return members
    .map((member) => mapGeoObject(member.GeoObject))
    .filter((result): result is SearchResult => result !== null)
}

export function zoomFromBounds(bounds: [[number, number], [number, number]]): number {
  const lngSpan = Math.abs(bounds[1][0] - bounds[0][0])
  const latSpan = Math.abs(bounds[1][1] - bounds[0][1])
  const span = Math.max(lngSpan, latSpan)
  if (span === 0) {
    return SEARCH_POINT_ZOOM
  }
  return Math.min(16, Math.max(3, Math.floor(Math.log2(360 / span))))
}
