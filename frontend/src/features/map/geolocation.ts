export const FALLBACK_LOCATION = { center: [30.315, 59.94] as [number, number], zoom: 8 }
export const GEOLOCATION_ZOOM = 10
export const GEOLOCATION_TIMEOUT_MS = 5000

export function requestPosition(timeoutMs: number): Promise<[number, number] | null> {
  if (!('geolocation' in navigator)) {
    return Promise.resolve(null)
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => resolve([position.coords.longitude, position.coords.latitude]),
      () => resolve(null),
      { timeout: timeoutMs }
    )
  })
}
