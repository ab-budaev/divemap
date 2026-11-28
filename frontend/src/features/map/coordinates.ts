export function parseCoordinates(query: string): [number, number] | null {
  const match = /^\s*(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)\s*$/.exec(query)
  if (!match) {
    return null
  }
  const lat = Number(match[1])
  const lng = Number(match[2])
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return null
  }
  return [lng, lat]
}
