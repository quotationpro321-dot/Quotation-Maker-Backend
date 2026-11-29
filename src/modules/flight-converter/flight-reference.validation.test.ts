import { describe, expect, it } from "vitest";

import { createAirlineBodySchema, createAirportBodySchema } from "./flight-reference.validation";

describe("createAirlineBodySchema", () => {
  it("normalizes the code and drops blank optional fields", () => {
    const result = createAirlineBodySchema.parse({ iata: " bg ", name: " Biman ", country: "" });

    expect(result).toEqual({ iata: "BG", name: "Biman", country: undefined });
  });

  it("accepts alphanumeric codes such as 6E", () => {
    expect(createAirlineBodySchema.parse({ iata: "6e", name: "IndiGo" }).iata).toBe("6E");
  });

  it.each(["B", "BGX", "B-"])("rejects invalid airline code %s", (iata) => {
    expect(createAirlineBodySchema.safeParse({ iata, name: "Test Air" }).success).toBe(false);
  });
});

describe("createAirportBodySchema", () => {
  it("normalizes the code and keeps optional location fields", () => {
    const result = createAirportBodySchema.parse({
      iata: "zyl",
      name: "Osmani International Airport",
      city: "Sylhet",
    });

    expect(result).toEqual({
      iata: "ZYL",
      name: "Osmani International Airport",
      city: "Sylhet",
      country: undefined,
    });
  });

  it.each(["ZY", "ZYLX", "Z1L"])("rejects invalid airport code %s", (iata) => {
    expect(createAirportBodySchema.safeParse({ iata, name: "Test Airport" }).success).toBe(false);
  });
});
