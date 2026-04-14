import { describe, expect, it } from "vitest";

import {
  mapFormSaveApiError,
  mapMediaUploadApiError,
  validateClientMediaFile,
} from "@/lib/utils/admin-errors";

describe("mapMediaUploadApiError", () => {
  it("maps unsupported file type", () => {
    const b = mapMediaUploadApiError("Unsupported file type", {
      file: new File([], "x.heic", { type: "image/heic" }),
    });
    expect(b.title).toContain("Dəstəklənməyən");
    expect(b.help).toMatch(/heic/i);
  });

  it("maps storage not configured", () => {
    const b = mapMediaUploadApiError("Storage not configured");
    expect(b.title).toMatch(/Yükləmə/);
    expect(b.help).toMatch(/SUPABASE_SERVICE_ROLE_KEY/);
  });

  it("maps 401 to session", () => {
    const b = mapMediaUploadApiError("Unauthorized", { httpStatus: 401 });
    expect(b.title).toMatch(/Sessiya/);
  });
});

describe("mapFormSaveApiError", () => {
  it("maps duplicate slug from API message", () => {
    const b = mapFormSaveApiError("Slug already exists: my-post", { httpStatus: 409 });
    expect(b.title).toMatch(/slug/);
    expect(b.description).toContain("my-post");
    expect(b.help).toMatch(/Alternativ/);
  });
});

describe("validateClientMediaFile", () => {
  it("rejects heic before upload", () => {
    const f = new File([new Uint8Array(100)], "a.heic", { type: "image/heic" });
    const b = validateClientMediaFile(f);
    expect(b).not.toBeNull();
    expect(b!.title).toContain("Dəstəklənməyən");
  });
});
