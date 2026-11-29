import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { flightReferenceService } from "./flight-reference.service";
import type { TCreateAirlineBody, TCreateAirportBody } from "./flight-reference.validation";

export const flightReferenceController = {
  createAirline: catchAsync(async (req: Request, res: Response) => {
    const data = await flightReferenceService.createAirline(req.body as TCreateAirlineBody, req.file);

    sendResponse(res, {
      statusCode: StatusCodes.CREATED,
      success: true,
      message: "Airline added successfully",
      data,
    });
  }),

  createAirport: catchAsync(async (req: Request, res: Response) => {
    const data = await flightReferenceService.createAirport(req.body as TCreateAirportBody);

    sendResponse(res, {
      statusCode: StatusCodes.CREATED,
      success: true,
      message: "Airport added successfully",
      data,
    });
  }),
};
