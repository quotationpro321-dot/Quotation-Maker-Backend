import z from "zod";

/** Multipart forms send empty strings for blank inputs; treat them as "not provided". */
const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((value) => (value ? value : undefined))
    .optional();

export const createAirlineBodySchema = z.object({
  iata: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{2}$/, { message: "Airline code must be 2 letters or digits." }),
  name: z.string().trim().min(2, { message: "Airline name is required." }).max(120),
  country: optionalText(80),
});

export const createAirportBodySchema = z.object({
  iata: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, { message: "Airport code must be 3 letters." }),
  name: z.string().trim().min(2, { message: "Airport name is required." }).max(160),
  city: optionalText(80),
  country: optionalText(80),
});

export type TCreateAirlineBody = z.infer<typeof createAirlineBodySchema>;
export type TCreateAirportBody = z.infer<typeof createAirportBodySchema>;
