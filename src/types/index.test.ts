import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { OSOGBO_AREAS, PROPERTY_TYPES } from "./index.ts";

describe("OSOGBO_AREAS", () => {
  it("lists 20 areas with no duplicates", () => {
    assert.equal(OSOGBO_AREAS.length, 20);
    assert.equal(new Set(OSOGBO_AREAS).size, 20);
    for (const area of OSOGBO_AREAS) {
      assert.equal(typeof area, "string");
      assert.ok(area.length > 0);
    }
  });

  it("covers the areas used across the site", () => {
    for (const area of [
      "Oke-Fia",
      "Dada Estate",
      "Igbona",
      "Sabo",
      "Stadium Road",
      "Osun State University Area",
      "Other",
    ]) {
      assert.ok(OSOGBO_AREAS.includes(area as never), `missing area: ${area}`);
    }
  });
});

describe("PROPERTY_TYPES", () => {
  it("matches the database CHECK constraint exactly", () => {
    // supabase-schema.sql: type CHECK (type IN ('house','apartment','shop','office','land'))
    assert.deepEqual(
      PROPERTY_TYPES.map(t => t.value),
      ["house", "apartment", "shop", "office", "land"],
    );
  });

  it("has a unique non-empty label for every type", () => {
    const labels = PROPERTY_TYPES.map(t => t.label);
    assert.equal(new Set(labels).size, labels.length);
    for (const label of labels) assert.ok(label.length > 0);
    assert.deepEqual(labels, ["House", "Apartment", "Shop", "Office", "Land"]);
  });
});
