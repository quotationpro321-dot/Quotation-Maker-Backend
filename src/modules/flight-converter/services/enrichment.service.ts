import { CACHE_KEYS } from "../../../constants/cacheKeys";
import { cacheWrapperService } from "../../../services/cacheWrapper.service";
import type { IResolvedAirline, IResolvedAirport, ParseWarning } from "../flight-converter.types";
import { Airline } from "../models/airline.model";
import { Airport } from "../models/airport.model";
import { buildDefaultAirlineLogoPath } from "../utils/airline-logo.utils";

const CACHE_TTL = 86400;

async function getAirlineByCode(code: string) {
  return cacheWrapperService.getOrSet({
    key: CACHE_KEYS.FLIGHT_AIRLINE(code),
    ttl: CACHE_TTL,
    fetcher: () => Airline.findOne({ iata: code }).lean(),
  });
}

async function getAirportByCode(code: string) {
  return cacheWrapperService.getOrSet({
    key: CACHE_KEYS.FLIGHT_AIRPORT(code),
    ttl: CACHE_TTL,
    fetcher: () => Airport.findOne({ iata: code }).lean(),
  });
}

export async function resolveAirline(
  code: string,
  warnings: ParseWarning[],
  line?: number,
): Promise<IResolvedAirline> {
  const upper = code.toUpperCase();
  const doc = await getAirlineByCode(upper);

  if (doc) {
    return { name: doc.name, logoPath: doc.logoPath, isKnown: true };
  }

  warnings.push({
    line,
    code: "UNKNOWN_AIRLINE",
    message: `Airline code "${upper}" is not in the reference database.`,
  });

  return { name: upper, logoPath: buildDefaultAirlineLogoPath(upper), isKnown: false };
}

export async function resolveAirport(
  code: string,
  warnings: ParseWarning[],
  line?: number,
): Promise<IResolvedAirport> {
  const upper = code.toUpperCase();
  const doc = await getAirportByCode(upper);

  if (doc) {
    return { name: doc.name, isKnown: true };
  }

  warnings.push({
    line,
    code: "UNKNOWN_AIRPORT",
    message: `Airport code "${upper}" is not in the reference database.`,
  });

  return { name: upper, isKnown: false };
}
