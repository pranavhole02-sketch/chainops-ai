import { describe, expect, it } from "vitest";

import { isChunkLoadError } from "@/lib/chunk-load-recovery";

describe("isChunkLoadError", () => {
  it("recognizes stale Next.js app chunk loading failures", () => {
    expect(
      isChunkLoadError(
        new Error("Loading chunk app/app/layout failed.\n(error: http://localhost:3000/_next/static/chunks/app/app/layout.js)")
      )
    ).toBe(true);
  });

  it("does not treat normal render errors as chunk loading failures", () => {
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
  });
});
