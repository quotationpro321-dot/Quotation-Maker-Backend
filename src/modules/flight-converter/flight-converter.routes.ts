import { Router } from "express";

import { airlineLogoUpload } from "../../middleware/airlineLogoUpload.middleware";
import { checkAuth } from "../../middleware/checkAuth.middleware";
import { flightConverterRateLimit } from "../../middleware/flightConverterRateLimit.middleware";
import { validateRequest } from "../../middleware/validateRequest.middleware";
import { UserRole } from "../user/user.types";
import { flightConverterController } from "./flight-converter.controller";
import { parseItineraryBodySchema } from "./flight-converter.validation";
import { flightReferenceController } from "./flight-reference.controller";
import {
  createAirlineBodySchema,
  createAirportBodySchema,
} from "./flight-reference.validation";

const router = Router();

const staff = [UserRole.ADMIN, UserRole.EMPLOYEE] as const;

router.post(
  "/parse",
  checkAuth(...staff),
  flightConverterRateLimit,
  validateRequest(parseItineraryBodySchema),
  flightConverterController.parse,
);

router.post(
  "/airlines",
  checkAuth(...staff),
  airlineLogoUpload,
  validateRequest(createAirlineBodySchema),
  flightReferenceController.createAirline,
);

router.post(
  "/airports",
  checkAuth(...staff),
  validateRequest(createAirportBodySchema),
  flightReferenceController.createAirport,
);

export const FlightConverterRoutes = router;
