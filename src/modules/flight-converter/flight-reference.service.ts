import { StatusCodes } from "http-status-codes";

import { cloudinaryUpload, uploadAirlineLogoToCloudinary } from "../../config/cloudinary.config";
import { CACHE_KEYS } from "../../constants/cacheKeys";
import { cacheWrapperService } from "../../services/cacheWrapper.service";
import AppError from "../../utils/AppError";
import type { IAirlineDto, IAirportDto } from "./flight-reference.types";
import type { TCreateAirlineBody, TCreateAirportBody } from "./flight-reference.validation";
import { Airline } from "./models/airline.model";
import { Airport } from "./models/airport.model";
import { buildDefaultAirlineLogoPath } from "./utils/airline-logo.utils";

const MONGO_DUPLICATE_KEY_CODE = 11000;

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === MONGO_DUPLICATE_KEY_CODE
  );
}

async function deleteUploadedLogoQuietly(publicId: string | undefined): Promise<void> {
  if (!publicId) return;
  try {
    await cloudinaryUpload.uploader.destroy(publicId);
  } catch (error) {
    console.error("[FLIGHT_REFERENCE] Failed to clean up airline logo", error);
  }
}

export const flightReferenceService = {
  async createAirline(input: TCreateAirlineBody, logo?: Express.Multer.File): Promise<IAirlineDto> {
    if (await Airline.exists({ iata: input.iata })) {
      throw new AppError(StatusCodes.CONFLICT, `Airline "${input.iata}" already exists.`);
    }

    const upload = logo?.buffer
      ? await uploadAirlineLogoToCloudinary(logo.buffer, input.iata)
      : undefined;

    try {
      const airline = await Airline.create({
        iata: input.iata,
        name: input.name,
        country: input.country,
        logoPath: upload?.secure_url ?? buildDefaultAirlineLogoPath(input.iata),
        logoPublicId: upload?.public_id,
      });

      await cacheWrapperService.invalidate([CACHE_KEYS.FLIGHT_AIRLINE(input.iata)]);

      return {
        iata: airline.iata,
        name: airline.name,
        country: airline.country,
        logoUrl: airline.logoPath,
      };
    } catch (error) {
      await deleteUploadedLogoQuietly(upload?.public_id);

      if (isDuplicateKeyError(error)) {
        throw new AppError(StatusCodes.CONFLICT, `Airline "${input.iata}" already exists.`);
      }
      throw error;
    }
  },

  async createAirport(input: TCreateAirportBody): Promise<IAirportDto> {
    if (await Airport.exists({ iata: input.iata })) {
      throw new AppError(StatusCodes.CONFLICT, `Airport "${input.iata}" already exists.`);
    }

    try {
      const airport = await Airport.create({
        iata: input.iata,
        name: input.name,
        city: input.city,
        country: input.country,
      });

      await cacheWrapperService.invalidate([CACHE_KEYS.FLIGHT_AIRPORT(input.iata)]);

      return {
        iata: airport.iata,
        name: airport.name,
        city: airport.city,
        country: airport.country,
      };
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppError(StatusCodes.CONFLICT, `Airport "${input.iata}" already exists.`);
      }
      throw error;
    }
  },
};
