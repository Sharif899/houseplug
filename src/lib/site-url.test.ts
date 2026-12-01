import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { getSiteUrl } from "./site-url.ts";

describe("getSiteUrl", () => {
  const original = process.env.NEXT_PUBLIC_APP_URL;
  afterEach(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = original;
  });

  it("falls back to osogborent.com when the env var is unset", () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    assert.equal(getSiteUrl(), "https://osogborent.com");
  });

  it("uses the env var when set", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://osogborent.com";
    assert.equal(getSiteUrl(), "https://osogborent.com");
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    assert.equal(getSiteUrl(), "http://localhost:3000");
  });

  it("trims a trailing slash and adds a missing scheme", () => {
    process.env.NEXT_PUBLIC_APP_URL = "osogborent.com/";
    assert.equal(getSiteUrl(), "https://osogborent.com");
  });

  it("never returns houseplug.ng", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://houseplug.ng";
    assert.equal(getSiteUrl(), "https://osogborent.com");
    process.env.NEXT_PUBLIC_APP_URL = "houseplug.ng";
    assert.equal(getSiteUrl(), "https://osogborent.com");
  });
});
