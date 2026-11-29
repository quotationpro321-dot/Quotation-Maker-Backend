/**
 * Convention-based logo path. Used when an airline has no uploaded logo so the
 * frontend can still try a bundled asset and fall back to a text label.
 */
export function buildDefaultAirlineLogoPath(iata: string): string {
  return `/airlines/${iata.toLowerCase()}.png`;
}
