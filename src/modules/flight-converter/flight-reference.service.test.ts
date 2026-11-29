import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  airlineExists: vi.fn(),
  airlineCreate: vi.fn(),
  airportExists: vi.fn(),
  airportCreate: vi.fn(),
  uploadLogo: vi.fn(),
  destroyLogo: vi.fn(),
  invalidateCache: vi.fn(),
}));

vi.mock("./models/airline.model", () => ({
  Airline: { exists: mocks.airlineExists, create: mocks.airlineCreate },
}));
vi.mock("./models/airport.model", () => ({
  Airport: { exists: mocks.airportExists, create: mocks.airportCreate },
}));
vi.mock("../../config/cloudinary.config", () => ({
  uploadAirlineLogoToCloudinary: mocks.uploadLogo,
  cloudinaryUpload: { uploader: { destroy: mocks.destroyLogo } },
}));
vi.mock("../../services/cacheWrapper.service", () => ({
  cacheWrapperService: { invalidate: mocks.invalidateCache },
}));

import { flightReferenceService } from "./flight-reference.service";

const logoFile = { buffer: Buffer.from("logo") } as Express.Multer.File;

describe("flightReferenceService.createAirline", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.airlineExists.mockResolvedValue(null);
  });

  it("rejects an airline that already exists", async () => {
    mocks.airlineExists.mockResolvedValue({ _id: "1" });

    await expect(
      flightReferenceService.createAirline({ iata: "BG", name: "Biman" }),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(mocks.uploadLogo).not.toHaveBeenCalled();
  });

  it("stores the Cloudinary URL and invalidates the cache", async () => {
    mocks.uploadLogo.mockResolvedValue({
      secure_url: "https://res.cloudinary.com/demo/bg.png",
      public_id: "quotation-maker/airline-logos/bg-1",
    });
    mocks.airlineCreate.mockImplementation(async (doc: Record<string, unknown>) => doc);

    const result = await flightReferenceService.createAirline(
      { iata: "BG", name: "Biman" },
      logoFile,
    );

    expect(mocks.airlineCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        logoPath: "https://res.cloudinary.com/demo/bg.png",
        logoPublicId: "quotation-maker/airline-logos/bg-1",
      }),
    );
    expect(result.logoUrl).toBe("https://res.cloudinary.com/demo/bg.png");
    expect(mocks.invalidateCache).toHaveBeenCalledWith(["ref:airline:BG"]);
  });

  it("falls back to the bundled logo path when no logo is uploaded", async () => {
    mocks.airlineCreate.mockImplementation(async (doc: Record<string, unknown>) => doc);

    const result = await flightReferenceService.createAirline({ iata: "6E", name: "IndiGo" });

    expect(mocks.uploadLogo).not.toHaveBeenCalled();
    expect(result.logoUrl).toBe("/airlines/6e.png");
  });

  it("removes the uploaded logo when the database write fails", async () => {
    mocks.uploadLogo.mockResolvedValue({ secure_url: "https://x/y.png", public_id: "pid" });
    mocks.airlineCreate.mockRejectedValue(new Error("db down"));

    await expect(
      flightReferenceService.createAirline({ iata: "BG", name: "Biman" }, logoFile),
    ).rejects.toThrow("db down");
    expect(mocks.destroyLogo).toHaveBeenCalledWith("pid");
  });

  it("maps a duplicate key race to a 409", async () => {
    mocks.airlineCreate.mockRejectedValue({ code: 11000 });

    await expect(
      flightReferenceService.createAirline({ iata: "BG", name: "Biman" }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });
});

describe("flightReferenceService.createAirport", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.airportExists.mockResolvedValue(null);
  });

  it("creates the airport and invalidates the cache", async () => {
    mocks.airportCreate.mockImplementation(async (doc: Record<string, unknown>) => doc);

    const result = await flightReferenceService.createAirport({
      iata: "ZYL",
      name: "Osmani International Airport",
      city: "Sylhet",
    });

    expect(result).toMatchObject({ iata: "ZYL", city: "Sylhet" });
    expect(mocks.invalidateCache).toHaveBeenCalledWith(["ref:airport:ZYL"]);
  });

  it("rejects an airport that already exists", async () => {
    mocks.airportExists.mockResolvedValue({ _id: "1" });

    await expect(
      flightReferenceService.createAirport({ iata: "ZYL", name: "Osmani" }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });
});
