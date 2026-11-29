import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RawFlightSegment } from "../flight-converter.types";

const mocks = vi.hoisted(() => ({
  resolveAirline: vi.fn(),
  resolveAirport: vi.fn(),
}));

vi.mock("./enrichment.service", () => ({
  resolveAirline: mocks.resolveAirline,
  resolveAirport: mocks.resolveAirport,
}));

import { normalizeSegments } from "./normalizer.service";

const buildRawSegment = (overrides: Partial<RawFlightSegment>): RawFlightSegment => ({
  segmentOrder: 1,
  airlineCode: "BG",
  flightNo: "202",
  bookingClass: "V",
  depDateStr: "30JAN",
  arrDateStr: "31JAN",
  fromCode: "LHR",
  toCode: "ZYL",
  depTimeStr: "1815",
  arrTimeStr: "0955",
  sourceLine: "",
  lineNumber: 1,
  ...overrides,
});

describe("normalizeSegments missingReferences", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reports unknown codes once, even when they repeat across segments", async () => {
    mocks.resolveAirline.mockResolvedValue({ name: "XY", logoPath: "/airlines/xy.png", isKnown: false });
    mocks.resolveAirport.mockImplementation(async (code: string) =>
      code === "LHR"
        ? { name: "London Heathrow Airport", isKnown: true }
        : { name: code, isKnown: false },
    );

    const { missingReferences } = await normalizeSegments(
      [
        buildRawSegment({ airlineCode: "XY", segmentOrder: 1 }),
        buildRawSegment({ airlineCode: "XY", segmentOrder: 2, fromCode: "ZYL", toCode: "LHR" }),
      ],
      [],
    );

    expect(missingReferences).toEqual({ airlineCodes: ["XY"], airportCodes: ["ZYL"] });
  });

  it("reports nothing when every code is known", async () => {
    mocks.resolveAirline.mockResolvedValue({ name: "Biman", logoPath: "https://x/bg.png", isKnown: true });
    mocks.resolveAirport.mockResolvedValue({ name: "Some Airport", isKnown: true });

    const { missingReferences, segments } = await normalizeSegments([buildRawSegment({})], []);

    expect(missingReferences).toEqual({ airlineCodes: [], airportCodes: [] });
    expect(segments[0].airlineLogoUrl).toBe("https://x/bg.png");
  });
});
