import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  buildPageUrl,
  clampPage,
  listingTitle,
  parsePriceParam,
  computeDashboardStats,
  extractStoragePaths,
  PRICE_RANGES,
  findPriceRangeByValue,
  parsePriceRangeValue,
  countActiveFilters,
  buildListingSlug,
  buildListingLocation,
  buildStorageUploadPath,
  validateListingForm,
  validateImageBatch,
  reviewPriceLabel,
  filterRequests,
  normalizeRequestWhatsApp,
  validateRequestForm,
  submitPropertyRequest,
  validateVerificationForm,
  submitVerificationRequest,
} from "./listing-helpers.ts";

describe("buildPageUrl", () => {
  it("keeps filters, drops the old page and sets the new one", () => {
    assert.equal(
      buildPageUrl({ type: "house", purpose: "rent", page: "2" }, 3),
      "/properties?type=house&purpose=rent&page=3",
    );
  });

  it("works with no filters at all", () => {
    assert.equal(buildPageUrl({}, 1), "/properties?page=1");
  });

  it("drops empty filter values", () => {
    assert.equal(
      buildPageUrl({ type: "", area: "Oke-Fia", search: undefined }, 2),
      "/properties?area=Oke-Fia&page=2",
    );
  });
});

describe("clampPage", () => {
  it("defaults to page 1 and never goes below it", () => {
    assert.equal(clampPage(undefined), 1);
    assert.equal(clampPage("1"), 1);
    assert.equal(clampPage("0"), 1);
    assert.equal(clampPage("-3"), 1);
    assert.equal(clampPage("5"), 5);
  });

  it("falls back to page 1 for non-numeric input instead of NaN", () => {
    assert.equal(clampPage("abc"), 1);
    assert.equal(clampPage(""), 1);
  });
});

describe("listingTitle", () => {
  it("names the default, rent, sale and shop listings", () => {
    assert.equal(listingTitle({}), "All Properties in Osogbo");
    assert.equal(listingTitle({ purpose: "rent" }), "Properties for Rent in Osogbo");
    assert.equal(listingTitle({ purpose: "sale" }), "Properties for Sale in Osogbo");
    assert.equal(listingTitle({ type: "shop" }), "Shops for Rent in Osogbo");
  });

  it("lets area win over purpose and type, as the page does", () => {
    assert.equal(
      listingTitle({ purpose: "rent", type: "shop", area: "Oke-Fia" }),
      "Properties in Oke-Fia, Osogbo",
    );
    assert.equal(
      listingTitle({ purpose: "rent", type: "shop" }),
      "Shops for Rent in Osogbo",
    );
  });
});

describe("parsePriceParam", () => {
  it("parses numbers and returns undefined when absent", () => {
    assert.equal(parsePriceParam("100000"), 100000);
    assert.equal(parsePriceParam(undefined), undefined);
    assert.equal(parsePriceParam(""), undefined);
  });

  it("ignores non-numeric and negative values instead of passing NaN through", () => {
    assert.equal(parsePriceParam("abc"), undefined);
    assert.equal(parsePriceParam("100000abc"), undefined);
    assert.equal(parsePriceParam("-500"), undefined);
    assert.equal(parsePriceParam("-1"), undefined);
  });
});

describe("computeDashboardStats", () => {
  it("counts totals, active, featured and views", () => {
    const props = [
      { is_available: true,  is_featured: true,  views: 10 },
      { is_available: true,  is_featured: false, views: 5 },
      { is_available: false, is_featured: false, views: 3 },
      { is_available: true,  is_featured: false, views: undefined },
    ];
    assert.deepEqual(computeDashboardStats(props), {
      total: 4, active: 3, featured: 1, views: 18,
    });
  });

  it("handles an empty dashboard and missing view counts", () => {
    assert.deepEqual(computeDashboardStats([]), {
      total: 0, active: 0, featured: 0, views: 0,
    });
  });
});

describe("extractStoragePaths", () => {
  it("pulls storage paths out of public Supabase URLs", () => {
    const urls = [
      "https://xyz.supabase.co/storage/v1/object/public/property-images/properties/abc/1710000000000.jpg",
      "https://xyz.supabase.co/storage/v1/object/public/property-images/properties/abc/1710000000001.png",
    ];
    assert.deepEqual(extractStoragePaths(urls), [
      "properties/abc/1710000000000.jpg",
      "properties/abc/1710000000001.png",
    ]);
  });

  it("drops URLs that are not storage images and handles empty input", () => {
    assert.deepEqual(
      extractStoragePaths([
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
        "https://xyz.supabase.co/storage/v1/object/public/property-images/properties/x/1.webp",
      ]),
      ["properties/x/1.webp"],
    );
    assert.deepEqual(extractStoragePaths([]), []);
    assert.deepEqual(extractStoragePaths(undefined), []);
    assert.deepEqual(extractStoragePaths(null), []);
  });
});

describe("PRICE_RANGES", () => {
  it("covers every band from any price to above a million", () => {
    assert.equal(PRICE_RANGES.length, 6);
    assert.equal(PRICE_RANGES[0].label, "Any Price");
    assert.equal(PRICE_RANGES[5].label, "Above ₦1M");
  });

  it("has contiguous bands with no gaps or overlaps", () => {
    // Each band starts where the previous one ends; the first and last
    // bands are open-ended (min/max undefined).
    for (let i = 1; i < PRICE_RANGES.length; i++) {
      assert.equal(PRICE_RANGES[i].min, PRICE_RANGES[i - 1].max);
    }
    assert.equal(PRICE_RANGES[0].max, undefined);
    assert.equal(PRICE_RANGES[PRICE_RANGES.length - 1].max, undefined);
  });

  it("round-trips through the select value format", () => {
    assert.equal(findPriceRangeByValue("100000-300000")?.label, "₦100k–₦300k");
    assert.equal(findPriceRangeByValue("-")?.label, "Any Price");
    assert.equal(findPriceRangeByValue("1000000-")?.label, "Above ₦1M");
    assert.equal(findPriceRangeByValue("999-888"), undefined);
  });
});

describe("parsePriceRangeValue", () => {
  it("splits min and max, empty side becomes undefined", () => {
    assert.deepEqual(parsePriceRangeValue("100000-300000"), { min: "100000", max: "300000" });
    assert.deepEqual(parsePriceRangeValue("-100000"), { min: undefined, max: "100000" });
    assert.deepEqual(parsePriceRangeValue("1000000-"), { min: "1000000", max: undefined });
    assert.deepEqual(parsePriceRangeValue("-"), { min: undefined, max: undefined });
  });
});

describe("countActiveFilters", () => {
  it("counts each active filter, price min+max as one", () => {
    const none = { type: "", purpose: "", area: "", min: "", max: "" };
    assert.equal(countActiveFilters(none), 0);
    assert.equal(countActiveFilters({ ...none, type: "house" }), 1);
    assert.equal(countActiveFilters({ ...none, min: "100000", max: "300000" }), 1);
    assert.equal(countActiveFilters({ ...none, max: "300000" }), 1);
    assert.equal(
      countActiveFilters({ type: "shop", purpose: "rent", area: "Sabo", min: "", max: "100000" }),
      4,
    );
  });
});

describe("buildListingSlug", () => {
  it("slugifies title plus area plus timestamp", () => {
    assert.equal(
      buildListingSlug("3 Bedroom Flat at Dada Estate", "Oke-Fia", 1710000000000),
      "3-bedroom-flat-at-dada-estate-oke-fia-1710000000000",
    );
  });
});

describe("buildListingLocation", () => {
  it("stores the area as 'Area, Osogbo'", () => {
    assert.equal(buildListingLocation("Dada Estate"), "Dada Estate, Osogbo");
  });
});

describe("buildStorageUploadPath", () => {
  it("builds the properties/<id>/<timestamp>.<ext> path", () => {
    assert.equal(
      buildStorageUploadPath("abc-123", 1710000000000, "front-view.jpg"),
      "properties/abc-123/1710000000000.jpg",
    );
  });

  it("keeps the original extension case and a dotless name as its own extension", () => {
    assert.equal(
      buildStorageUploadPath("abc-123", 1710000000000, "PHOTO.JPG"),
      "properties/abc-123/1710000000000.JPG",
    );
    assert.equal(
      buildStorageUploadPath("abc-123", 1710000000000, "photo"),
      "properties/abc-123/1710000000000.photo",
    );
  });
});

describe("validateListingForm", () => {
  it("requires title, price, area and description", () => {
    const full = { title: "3 Bedroom Flat", price: "250000", area: "Oke-Fia", description: "Nice place" };
    assert.equal(validateListingForm(full), null);
    assert.equal(validateListingForm({ ...full, title: "" }), "Fill all required fields.");
    assert.equal(validateListingForm({ ...full, price: "" }), "Fill all required fields.");
    assert.equal(validateListingForm({ ...full, area: "" }), "Fill all required fields.");
    assert.equal(validateListingForm({ ...full, description: "" }), "Fill all required fields.");
  });
});

describe("validateImageBatch", () => {
  const file = (size: number, name = "photo.jpg") => ({ name, size });

  it("accepts up to 10 photos in total", () => {
    const r = validateImageBatch(9, [file(1000)]);
    assert.equal(r.error, null);
    assert.equal(r.accepted.length, 1);
  });

  it("rejects the whole batch past 10 photos", () => {
    const r = validateImageBatch(9, [file(1000), file(1000)]);
    assert.equal(r.error, "Max 10 images.");
    assert.equal(r.accepted.length, 0);
  });

  it("drops oversized files silently and rejects exactly 5 MiB", () => {
    const r = validateImageBatch(0, [
      file(1024),
      file(6 * 1024 * 1024, "big.jpg"),
      file(5 * 1024 * 1024, "exact.jpg"),
    ]);
    assert.equal(r.error, null);
    assert.deepEqual(r.accepted.map(f => f.name), ["photo.jpg"]);
  });
});

describe("reviewPriceLabel", () => {
  it("formats the review-step price with period for rentals only", () => {
    assert.equal(reviewPriceLabel("250000", "rent", "yearly"), "₦250,000/yr");
    assert.equal(reviewPriceLabel("250000", "rent", "monthly"), "₦250,000/mo");
    assert.equal(reviewPriceLabel("18000000", "sale", "yearly"), "₦18,000,000");
  });

  it("treats a missing price as zero", () => {
    assert.equal(reviewPriceLabel("", "rent", "yearly"), "₦0/yr");
  });
});

describe("filterRequests", () => {
  const reqs = [
    { type: "house", urgency: "normal" },
    { type: "shop", urgency: "urgent" },
    { type: "house", urgency: "urgent" },
    { type: "land", urgency: "normal" },
  ];

  it("returns everything for all, filters by type and by urgency", () => {
    assert.equal(filterRequests(reqs, "all").length, 4);
    assert.equal(filterRequests(reqs, "house").length, 2);
    assert.equal(filterRequests(reqs, "shop").length, 1);
    assert.equal(filterRequests(reqs, "urgent").length, 2);
  });

  it("filters office and land requests too", () => {
    const officeReqs = [
      ...reqs,
      { type: "office", urgency: "normal" },
      { type: "office", urgency: "urgent" },
    ];
    assert.equal(filterRequests(officeReqs, "office").length, 2);
    assert.equal(filterRequests(officeReqs, "land").length, 1);
  });
});

describe("normalizeRequestWhatsApp", () => {
  it("strips everything but digits", () => {
    assert.equal(normalizeRequestWhatsApp("+234 806 666 1895"), "2348066661895");
    assert.equal(normalizeRequestWhatsApp("0806-666-1895"), "08066661895");
  });
});

describe("validateRequestForm", () => {
  it("requires whatsapp, area and type", () => {
    const full = { whatsapp: "2348066661895", area: "Oke-Fia", type: "house" };
    assert.equal(validateRequestForm(full), null);
    assert.equal(
      validateRequestForm({ ...full, whatsapp: "" }),
      "Please fill in WhatsApp number, area, and property type.",
    );
    assert.equal(
      validateRequestForm({ ...full, area: "" }),
      "Please fill in WhatsApp number, area, and property type.",
    );
    assert.equal(
      validateRequestForm({ ...full, type: "" }),
      "Please fill in WhatsApp number, area, and property type.",
    );
  });
});

describe("submitPropertyRequest", () => {
  const fullForm = {
    name: "Adeola K.",
    whatsapp: "0803 123 4567",
    type: "house",
    purpose: "rent",
    area: "Oke-Fia",
    budget_min: "500000",
    budget_max: "",
    bedrooms: "2 bedrooms",
    timeline: "ASAP / Immediately",
    description: "Must have water.",
    urgency: "normal",
  };

  type InsertCall = { table: string; row: Record<string, unknown> };
  function fakeClient(
    calls: InsertCall[],
    insertImpl: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }>,
  ) {
    return {
      from: (table: string) => ({
        insert: async (row: Record<string, unknown>) => {
          calls.push({ table, row });
          return insertImpl(row);
        },
      }),
    } as unknown as SupabaseClient;
  }

  it("inserts the request and reports success only on a real insert", async () => {
    const calls: InsertCall[] = [];
    const client = fakeClient(calls, async () => ({ error: null }));
    assert.deepEqual(await submitPropertyRequest(client, fullForm), { ok: true });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].table, "property_requests");
    assert.equal(calls[0].row.whatsapp, "08031234567");
    assert.equal(calls[0].row.budget_min, 500000);
    assert.equal(calls[0].row.budget_max, null);
    assert.equal(calls[0].row.is_fulfilled, false);
  });

  it("keeps the failure honest: an insert error is an error, never a success", async () => {
    const calls: InsertCall[] = [];
    const client = fakeClient(calls, async () => ({ error: { message: "row-level security" } }));
    assert.deepEqual(await submitPropertyRequest(client, fullForm), {
      ok: false,
      error: "Could not submit your request, please try again",
    });
    assert.equal(calls.length, 1);
  });

  it("does not insert when validation fails", async () => {
    const calls: InsertCall[] = [];
    const client = fakeClient(calls, async () => ({ error: null }));
    assert.deepEqual(await submitPropertyRequest(client, { ...fullForm, whatsapp: "" }), {
      ok: false,
      error: "Please fill in WhatsApp number, area, and property type.",
    });
    assert.equal(calls.length, 0);
  });
});

describe("validateVerificationForm", () => {
  const full = {
    full_name: "Adeola K.",
    business_name: "Adeola Properties",
    phone: "08031234567",
    id_type: "national_id" as const,
    id_number: "12345678901",
    business_address: "12 Dada Estate, Osogbo",
    notes: "",
  };

  it("passes a complete form and names the missing fields", () => {
    assert.equal(validateVerificationForm(full), null);
    assert.equal(
      validateVerificationForm({ ...full, id_number: "" }),
      "Fill in your full name, phone, ID type and ID number.",
    );
    assert.equal(
      validateVerificationForm({ ...full, id_type: "" }),
      "Fill in your full name, phone, ID type and ID number.",
    );
  });
});

describe("submitVerificationRequest", () => {
  const full = {
    full_name: "Adeola K.",
    business_name: "Adeola Properties",
    phone: "08031234567",
    id_type: "national_id" as const,
    id_number: "12345678901",
    business_address: "12 Dada Estate, Osogbo",
    notes: "",
  };

  type InsertCall = { table: string; row: Record<string, unknown> };
  function fakeClient(
    calls: InsertCall[],
    insertImpl: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }>,
  ) {
    return {
      from: (table: string) => ({
        insert: async (row: Record<string, unknown>) => {
          calls.push({ table, row });
          return insertImpl(row);
        },
      }),
    } as unknown as SupabaseClient;
  }

  it("inserts a pending request for the agent", async () => {
    const calls: InsertCall[] = [];
    const client = fakeClient(calls, async () => ({ error: null }));
    assert.deepEqual(
      await submitVerificationRequest(client, "user-123", full),
      { ok: true },
    );
    assert.equal(calls.length, 1);
    assert.equal(calls[0].table, "verification_requests");
    assert.equal(calls[0].row.user_id, "user-123");
    assert.equal(calls[0].row.status, "pending");
    assert.equal(calls[0].row.id_type, "national_id");
  });

  it("reports an insert error honestly instead of a success", async () => {
    const calls: InsertCall[] = [];
    const client = fakeClient(calls, async () => ({ error: { message: "table does not exist" } }));
    assert.deepEqual(
      await submitVerificationRequest(client, "user-123", full),
      { ok: false, error: "Could not submit your verification request, please try again" },
    );
    assert.equal(calls.length, 1);
  });

  it("does not insert when validation fails", async () => {
    const calls: InsertCall[] = [];
    const client = fakeClient(calls, async () => ({ error: null }));
    assert.deepEqual(
      await submitVerificationRequest(client, "user-123", { ...full, phone: "" }),
      { ok: false, error: "Fill in your full name, phone, ID type and ID number." },
    );
    assert.equal(calls.length, 0);
  });
});
