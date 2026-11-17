import { describe, expect, it } from "vitest";
import { quote } from "../src/lib/pricing";
import { validateBooking } from "../src/lib/booking";

const today = new Date("2026-11-17T10:00:00Z");

describe("quote", () => {
  it("counts both end dates and prices by day", () => {
    expect(quote("suv", "2026-12-01", "2026-12-03")).toEqual({
      days: 3,
      perDay: 79,
      subtotal: 237,
      discount: 0,
      total: 237,
    });
  });

  it("applies the week discount from 7 days", () => {
    const q = quote("citadine", "2026-12-01", "2026-12-07");
    expect(q?.days).toBe(7);
    expect(q?.discount).toBe(27); // 10% of 273, rounded
    expect(q?.total).toBe(246);
  });

  it("rejects a return before the pickup and unknown dates", () => {
    expect(quote("suv", "2026-12-05", "2026-12-01")).toBeNull();
    expect(quote("suv", "2026-02-31", "2026-03-02")).toBeNull();
  });
});

describe("validateBooking", () => {
  const valid = {
    name: "Karim Haddad",
    contact: "karim.haddad@example.com",
    category: "berline",
    pickup: "2026-12-20",
    dropoff: "2026-12-27",
    message: "",
  };

  it("accepts a phone number or an e-mail as contact", () => {
    expect(validateBooking(valid, today).ok).toBe(true);
    expect(
      validateBooking({ ...valid, contact: "+32 470 12 34 56" }, today).ok,
    ).toBe(true);
  });

  it("rejects a past pickup and a bad contact", () => {
    const r = validateBooking(
      { ...valid, pickup: "2026-01-01", contact: "xx" },
      today,
    );
    expect(r.ok).toBe(false);
  });
});
